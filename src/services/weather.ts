import type { City, HourlyForecast, HourlyWeather, TodayWeather } from '@/types/weather';

import { requestJson } from './api';
import { searchCities } from './cities';

type WeatherResponse = {
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  time: string;
  maxTemperature: number;
  minTemperature: number;
  humidity: number;
  windSpeed: number;
  precipitationProbability: number;
};

export interface WeatherService {
  getTodayWeather(city: City, signal?: AbortSignal): Promise<TodayWeather>;
  getHourlyWeather(city: City, signal?: AbortSignal): Promise<HourlyForecast>;
  searchCities(query: string, signal?: AbortSignal): Promise<City[]>;
}

export const defaultCity: City = {
  id: '1815286', name: '成都市', region: '四川 · 中国', latitude: 30.57, longitude: 104.07,
};

function isWeatherResponse(value: unknown): value is WeatherResponse {
  if (typeof value !== 'object' || value === null) return false;
  const data = value as Record<string, unknown>;
  const numericFields = [
    'temperature',
    'apparentTemperature',
    'weatherCode',
    'maxTemperature',
    'minTemperature',
    'humidity',
    'windSpeed',
    'precipitationProbability',
  ];

  return typeof data.time === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(data.time) &&
    numericFields.every((key) => typeof data[key] === 'number' && Number.isFinite(data[key]));
}

/** Fetch and validate the backend response before applying any display mapping. */
async function fetchWeatherByCoordinates(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherResponse> {
  const data = await requestJson(`/api/weather?latitude=${latitude}&longitude=${longitude}`, signal);
  if (!isWeatherResponse(data)) {
    throw new Error('天气接口缺少有效的时间或天气数值。');
  }
  return data;
}

function describeWeather(code: number): Pick<TodayWeather, 'condition' | 'conditionLabel'> {
  if (code === 0) return { condition: 'sunny', conditionLabel: '晴' };
  if (code === 1) return { condition: 'sunny', conditionLabel: '大部晴朗' };
  if (code === 2) return { condition: 'cloudy', conditionLabel: '多云' };
  if (code === 3) return { condition: 'overcast', conditionLabel: '阴' };
  if ([45, 48].includes(code)) return { condition: 'fog', conditionLabel: '雾' };
  if ([51, 53, 55].includes(code)) return { condition: 'rainy', conditionLabel: '毛毛雨' };
  if ([56, 57, 66, 67].includes(code)) return { condition: 'rainy', conditionLabel: '冻雨' };
  if ([61, 63, 65].includes(code)) return { condition: 'rainy', conditionLabel: '雨' };
  if ([80, 81, 82].includes(code)) return { condition: 'rainy', conditionLabel: '阵雨' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { condition: 'snow', conditionLabel: '雪' };
  if ([95, 96, 99].includes(code)) return { condition: 'thunderstorm', conditionLabel: '雷雨' };
  return { condition: 'unknown', conditionLabel: '天气未知' };
}

function isHourlyPoint(value: unknown, expectedTime: string): value is HourlyWeather {
  if (typeof value !== 'object' || value === null) return false;
  const point = value as Record<string, unknown>;
  return (point.time === expectedTime || point.time === `${expectedTime}:00`) &&
    (point.temperature === null ||
      (typeof point.temperature === 'number' && Number.isFinite(point.temperature)));
}

export const weatherService: WeatherService = {
  async getTodayWeather(city, signal) {
    const data = await fetchWeatherByCoordinates(city.latitude, city.longitude, signal);
    return {
      city,
      date: data.time.split('T')[0],
      updatedAt: data.time,
      ...describeWeather(data.weatherCode),
      temperature: data.temperature,
      feelsLike: data.apparentTemperature,
      high: data.maxTemperature,
      low: data.minTemperature,
      humidity: data.humidity,
      windSpeed: data.windSpeed,
      precipitationProbability: data.precipitationProbability,
    };
  },
  async getHourlyWeather({ latitude, longitude }, signal) {
    const data = await requestJson(`/api/weather/hourly?latitude=${latitude}&longitude=${longitude}`, signal);
    const errorMessage = '逐小时天气接口未返回有效的 24 小时气温。';
    if (typeof data !== 'object' || data === null) throw new Error(errorMessage);

    const { date, timezone, temperatureUnit, hourly } = data as Record<string, unknown>;
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        typeof timezone !== 'string' || !timezone.trim() ||
        temperatureUnit !== '°C' || !Array.isArray(hourly) || hourly.length !== 24) {
      throw new Error(errorMessage);
    }

    const points: unknown[] = hourly;
    if (!points.every((point, hour): point is HourlyWeather =>
      isHourlyPoint(point, `${date}T${String(hour).padStart(2, '0')}:00`)
    )) {
      throw new Error(errorMessage);
    }
    return { date, timezone, points };
  },
  async searchCities(query, signal) {
    const cities = await searchCities(query, signal);
    return cities.map(city => ({
      id: String(city.id), name: city.name,
      region: [...new Set([city.admin3, city.admin2, city.admin1, city.country].filter(Boolean))].join(' · '),
      latitude: city.latitude, longitude: city.longitude,
    }));
  },
};
