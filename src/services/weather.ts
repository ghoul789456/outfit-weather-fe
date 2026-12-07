import type { City, TodayWeather } from '@/types/weather';

export interface WeatherService {
  getTodayWeather(city: City, signal?: AbortSignal): Promise<TodayWeather>;
  searchCities(query: string, signal?: AbortSignal): Promise<City[]>;
}

export const defaultCity: City = { id: 'chengdu', name: '成都市', region: '四川省' };

const cities = [
  { ...defaultCity, search: 'chengdu cd' },
  { id: 'beijing', name: '北京市', region: '北京市', search: 'beijing bj' },
  { id: 'shanghai', name: '上海市', region: '上海市', search: 'shanghai sh' },
  { id: 'hangzhou', name: '杭州市', region: '浙江省', search: 'hangzhou hz' },
  { id: 'guangzhou', name: '广州市', region: '广东省', search: 'guangzhou gz' },
  { id: 'shenzhen', name: '深圳市', region: '广东省', search: 'shenzhen sz' },
  { id: 'chongqing', name: '重庆市', region: '重庆市', search: 'chongqing cq' },
  { id: 'wuhan', name: '武汉市', region: '湖北省', search: 'wuhan wh' },
  { id: 'xian', name: '西安市', region: '陕西省', search: 'xian xa' },
];

function waitForDemo(signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      reject(Object.assign(new Error('Request aborted'), { name: 'AbortError' }));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort);
      resolve();
    }, 280);
    if (signal?.aborted) abort();
    else signal?.addEventListener('abort', abort, { once: true });
  });
}

export const mockWeatherService: WeatherService = {
  async getTodayWeather(city, signal) {
    await waitForDemo(signal);
    const date = new Date();
    const localDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return {
      city,
      date: localDate,
      condition: 'cloudy',
      conditionLabel: '多云',
      temperature: 15,
      feelsLike: 13,
      high: 19,
      low: 8,
      humidity: 72,
      windSpeed: 12,
      precipitationProbability: 10,
      hourly: [
        { time: '08:00', temperature: 10 },
        { time: '10:00', temperature: 15 },
        { time: '12:00', temperature: 19 },
        { time: '14:00', temperature: 18 },
        { time: '18:00', temperature: 14 },
        { time: '22:00', temperature: 9 },
      ],
    };
  },
  async searchCities(query, signal) {
    await waitForDemo(signal);
    const normalized = query.trim().toLowerCase();
    return cities
      .filter((city) => `${city.name} ${city.region} ${city.search}`.toLowerCase().includes(normalized))
      .map(({ id, name, region }) => ({ id, name, region }));
  },
};

/**
 * Integration point for the two backend endpoints.
 * Replace this implementation once their URLs, city IDs and response fields are available.
 * Both methods accept AbortSignal so stale searches/city requests can be cancelled.
 * Do not invent endpoint paths or assume the backend's response envelope.
 */
export const weatherService: WeatherService = mockWeatherService;
