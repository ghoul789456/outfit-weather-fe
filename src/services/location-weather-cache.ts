import AsyncStorage from '@react-native-async-storage/async-storage';

import type { City, HourlyForecast, TodayWeather } from '@/types/weather';

import { isCoordinates, type Coordinates } from './device-location';

type CachedValue<T> = { value: T; fetchedAt: number };

export type LocationWeatherCache = {
  city: City;
  locatedAt: number;
  current?: CachedValue<TodayWeather>;
  hourly?: CachedValue<HourlyForecast>;
};

const storageKey = 'weather.location.v1';
const minute = 60_000;
const day = 24 * 60 * minute;
let pendingWrite = Promise.resolve();

export function locationCity(coordinates: Coordinates): City {
  const latitude = Number(coordinates.latitude.toFixed(2));
  const longitude = Number(coordinates.longitude.toFixed(2));
  return { id: `gps:${latitude},${longitude}`, name: '当前位置', region: '', latitude, longitude };
}

function isRecent(timestamp: number, maxAge: number) {
  const age = Date.now() - timestamp;
  return age >= 0 && age < maxAge;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCachedValue(value: unknown): value is CachedValue<Record<string, unknown>> {
  return isRecord(value) && isRecord(value.value) &&
    typeof value.fetchedAt === 'number' && isRecent(value.fetchedAt, day);
}

function isCurrentWeather(value: unknown): value is CachedValue<TodayWeather> {
  if (!isCachedValue(value)) return false;
  const weather = value.value;
  return typeof weather.date === 'string' && typeof weather.updatedAt === 'string' &&
    typeof weather.condition === 'string' &&
    ['cloudy', 'sunny', 'overcast', 'fog', 'rainy', 'snow', 'thunderstorm', 'unknown'].includes(weather.condition) &&
    typeof weather.conditionLabel === 'string' &&
    ['temperature', 'feelsLike', 'high', 'low', 'humidity', 'windSpeed', 'precipitationProbability']
      .every((key) => typeof weather[key] === 'number' && Number.isFinite(weather[key]));
}

function isHourlyForecast(value: unknown): value is CachedValue<HourlyForecast> {
  if (!isCachedValue(value)) return false;
  const forecast = value.value;
  return typeof forecast.date === 'string' && typeof forecast.timezone === 'string' &&
    Array.isArray(forecast.points) && forecast.points.length === 24 &&
    forecast.points.every((point: unknown) => isRecord(point) && typeof point.time === 'string' &&
      (point.temperature === null || (typeof point.temperature === 'number' && Number.isFinite(point.temperature))));
}

export async function readLocationCache(): Promise<LocationWeatherCache | null> {
  try {
    await pendingWrite;
    const raw = await AsyncStorage.getItem(storageKey);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || !isCoordinates(data.city) || typeof data.locatedAt !== 'number' ||
        !isRecent(data.locatedAt, 7 * day)) return null;

    const city = locationCity(data.city);
    return {
      city,
      locatedAt: data.locatedAt,
      current: isCurrentWeather(data.current) ? {
        ...data.current, value: { ...data.current.value, city },
      } : undefined,
      hourly: isHourlyForecast(data.hourly) ? data.hourly : undefined,
    };
  } catch {
    return null;
  }
}

export function writeLocationCache(cache: LocationWeatherCache | null) {
  pendingWrite = pendingWrite.then(() => cache
    ? AsyncStorage.setItem(storageKey, JSON.stringify(cache))
    : AsyncStorage.removeItem(storageKey)
  ).catch(() => undefined);
}

function isLocalToday(date: string, timezone: string) {
  try {
    const parts = new Intl.DateTimeFormat('en', {
      timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(new Date());
    const findPart = (type: string) => parts.find((part) => part.type === type)?.value;
    return date === `${findPart('year')}-${findPart('month')}-${findPart('day')}`;
  } catch {
    return false;
  }
}

export function cachedWeather(cache: LocationWeatherCache | null) {
  const current = cache?.current && isRecent(cache.current.fetchedAt, day)
    ? cache.current : undefined;
  const hourly = cache?.hourly && isRecent(cache.hourly.fetchedAt, day) &&
    isLocalToday(cache.hourly.value.date, cache.hourly.value.timezone)
    ? cache.hourly : undefined;
  const timezone = cache?.hourly?.value.timezone;
  return {
    current: current?.value ?? null,
    hourly: hourly?.value.points ?? [],
    currentFresh: !!current && isRecent(current.fetchedAt, 15 * minute) &&
      (!timezone || isLocalToday(current.value.date, timezone)),
    hourlyFresh: !!hourly && isRecent(hourly.fetchedAt, 60 * minute),
  };
}
