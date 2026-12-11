import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';

import {
  getDeviceCoordinates,
  getLocationPermission,
  hasLocationServices,
  isNearby,
  type LocationStatus,
} from '@/services/device-location';
import {
  cachedWeather,
  locationCity,
  readLocationCache,
  writeLocationCache,
  type LocationWeatherCache,
} from '@/services/location-weather-cache';
import { defaultCity, weatherService } from '@/services/weather';
import type { City, HourlyWeather, TodayWeather } from '@/types/weather';

type WeatherState = {
  city: City;
  weather: TodayWeather | null;
  hourly: HourlyWeather[];
  loading: boolean;
  hourlyLoading: boolean;
  error: string | null;
  hourlyError: string | null;
};

const initialWeather: WeatherState = {
  city: defaultCity,
  weather: null,
  hourly: [],
  loading: true,
  hourlyLoading: true,
  error: null,
  hourlyError: null,
};

export function useTodayWeather() {
  const [state, setState] = useState(initialWeather);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('locating');
  const cache = useRef<LocationWeatherCache | null | undefined>(undefined);
  const selected = useRef<City | null>(null);
  const autoLocation = useRef(true);
  const locationRequest = useRef<AbortController | null>(null);
  const weatherRequest = useRef<{ cityId: string; controller: AbortController } | null>(null);

  const loadWeather = useCallback((city: City, force = false, clearPrevious = false) => {
    if (weatherRequest.current?.cityId === city.id && !force) return;
    weatherRequest.current?.controller.abort();
    weatherRequest.current = null;
    selected.current = city;

    const saved = cachedWeather(cache.current?.city.id === city.id ? cache.current : null);
    const loading = force || !saved.currentFresh;
    const hourlyLoading = force || !saved.hourlyFresh;
    setState((previous) => ({
      city,
      weather: saved.current ?? (clearPrevious ? null : previous.weather),
      hourly: saved.hourly.length > 0 ? saved.hourly :
        (previous.city.id === city.id && loading && force ? previous.hourly : []),
      loading,
      hourlyLoading,
      error: null,
      hourlyError: null,
    }));

    if (!loading && !hourlyLoading) return;

    const controller = new AbortController();
    const { signal } = controller;
    weatherRequest.current = { cityId: city.id, controller };
    const requests: Promise<void>[] = [];

    if (loading) {
      requests.push(weatherService.getTodayWeather(city, signal).then((weather) => {
        if (signal.aborted) return;
        if (cache.current?.city.id === city.id) {
          cache.current = { ...cache.current, current: { value: weather, fetchedAt: Date.now() } };
          writeLocationCache(cache.current);
        }
        setState((previous) => ({ ...previous, weather, loading: false }));
      }).catch((error: unknown) => {
        if (signal.aborted) return;
        const message = error instanceof Error ? error.message : '天气暂时没有更新成功，请稍后重试。';
        setState((previous) => ({ ...previous, error: message, loading: false }));
      }));
    }

    if (hourlyLoading) {
      requests.push(weatherService.getHourlyWeather(city, signal).then((forecast) => {
        if (signal.aborted) return;
        if (cache.current?.city.id === city.id) {
          cache.current = { ...cache.current, hourly: { value: forecast, fetchedAt: Date.now() } };
          writeLocationCache(cache.current);
        }
        setState((previous) => ({ ...previous, hourly: forecast.points, hourlyLoading: false }));
      }).catch((error: unknown) => {
        if (signal.aborted) return;
        const message = error instanceof Error ? error.message : '逐小时天气加载失败。';
        setState((previous) => ({ ...previous, hourlyError: message, hourlyLoading: false }));
      }));
    }

    void Promise.all(requests).finally(() => {
      if (weatherRequest.current?.controller === controller) weatherRequest.current = null;
    });
  }, []);

  const locate = useCallback(async (prompt: 'first-use' | 'user' | 'never') => {
    if (locationRequest.current || !autoLocation.current) return false;
    const controller = new AbortController();
    const { signal } = controller;
    locationRequest.current = controller;

    // Keep the user's manual selection if a location retry fails.
    let hasPermission = false;
    function fallback(status: LocationStatus) {
      if (signal.aborted) return false;
      setLocationStatus(status);
      if (hasPermission && cache.current && (!selected.current || selected.current.id.startsWith('gps:'))) {
        loadWeather(cache.current.city);
      } else if (!selected.current || selected.current.id.startsWith('gps:')) {
        loadWeather(defaultCity, false, true);
      }
      return false;
    }

    try {
      const [saved, permission] = await Promise.all([
        cache.current === undefined ? readLocationCache() : cache.current,
        getLocationPermission(prompt, signal),
      ]);
      if (signal.aborted) return false;
      cache.current = saved;
      if (permission !== 'granted') {
        cache.current = null;
        writeLocationCache(null);
        return fallback(permission);
      }
      hasPermission = true;

      if (saved && !selected.current) {
        const display = cachedWeather(saved);
        selected.current = saved.city;
        setState({
          ...initialWeather,
          city: saved.city,
          weather: display.current,
          hourly: display.hourly,
          loading: !display.current,
          hourlyLoading: display.hourly.length === 0,
        });
      }

      if (!(await hasLocationServices())) return fallback('disabled');
      if (signal.aborted) return false;
      setLocationStatus('locating');
      const coordinates = await getDeviceCoordinates(signal);
      if (signal.aborted) return false;

      const previous = cache.current;
      const nearby = previous && isNearby(previous.city, coordinates);
      const city = nearby ? previous.city : locationCity(coordinates);
      cache.current = nearby
        ? { ...previous, locatedAt: Date.now() }
        : { city, locatedAt: Date.now() };
      writeLocationCache(cache.current);
      setLocationStatus('located');
      loadWeather(city);
      return true;
    } catch {
      return fallback('unavailable');
    } finally {
      if (locationRequest.current === controller) locationRequest.current = null;
    }
  }, [loadWeather]);

  useEffect(() => {
    void locate('first-use');
    let wasBackgrounded = false;
    const appState = AppState.addEventListener('change', (next) => {
      if (next === 'background') {
        wasBackgrounded = true;
      } else if (next === 'active' && wasBackgrounded) {
        wasBackgrounded = false;
        void locate('never');
      }
    });
    return () => {
      appState.remove();
      locationRequest.current?.abort();
      locationRequest.current = null;
      weatherRequest.current?.controller.abort();
      weatherRequest.current = null;
    };
  }, [locate]);

  function selectCity(city: City) {
    autoLocation.current = false;
    locationRequest.current?.abort();
    locationRequest.current = null;
    setLocationStatus((previous) => previous === 'locating' ? 'idle' : previous);
    if (city.id !== selected.current?.id) loadWeather(city);
  }

  function requestLocation() {
    if (locationRequest.current) return Promise.resolve(false);
    autoLocation.current = true;
    setLocationStatus('locating');
    return locate('user');
  }

  function openLocationSettings() {
    autoLocation.current = true;
    if (Platform.OS !== 'web') void Linking.openSettings().catch(() => undefined);
  }

  function refresh() {
    if (!selected.current || weatherRequest.current || locationRequest.current) return;
    loadWeather(selected.current, true);
  }

  return { ...state, locationStatus, selectCity, requestLocation, openLocationSettings, refresh };
}
