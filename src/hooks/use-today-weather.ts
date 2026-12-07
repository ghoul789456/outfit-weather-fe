import { useEffect, useState } from 'react';

import { defaultCity, weatherService } from '@/services/weather';
import type { City, TodayWeather } from '@/types/weather';

export function useTodayWeather() {
  const [city, setCity] = useState<City>(defaultCity);
  const [weather, setWeather] = useState<TodayWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    weatherService.getTodayWeather(city, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setWeather(result);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setError(error instanceof Error ? error.message : '天气暂时没有更新成功，请稍后重试。');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [city, revision]);

  function selectCity(nextCity: City) {
    if (nextCity.id === city.id) return;
    setLoading(true);
    setError(null);
    setCity(nextCity);
  }

  function refresh() {
    if (loading) return;
    setLoading(true);
    setError(null);
    setRevision((value) => value + 1);
  }

  return { city, weather, loading, error, selectCity, refresh };
}
