import { getWeather } from './weather-api';
import { searchCities } from './cities';
import type { City, TodayWeather } from '@/types/weather';

export interface WeatherService {
  getTodayWeather(city: City, signal?: AbortSignal): Promise<TodayWeather>;
  searchCities(query: string, signal?: AbortSignal): Promise<City[]>;
}

export const defaultCity: City = {
  id: '1815286', name: '成都市', region: '四川 · 中国', latitude: 30.57, longitude: 104.07,
};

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

export const weatherService: WeatherService = {
  async getTodayWeather(city, signal) {
    const data = await getWeather(city.latitude, city.longitude, signal);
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
  async searchCities(query, signal) {
    const cities = await searchCities(query, signal);
    return cities.map(city => ({
      id: String(city.id), name: city.name,
      region: [...new Set([city.admin3, city.admin2, city.admin1, city.country].filter(Boolean))].join(' · '),
      latitude: city.latitude, longitude: city.longitude,
    }));
  },
};
