import { requestJson } from './api';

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

function isWeatherResponse(value: unknown): value is WeatherResponse {
  if (typeof value !== 'object' || value === null) return false;
  const data = value as Record<string, unknown>;
  const numericFields = ['temperature', 'apparentTemperature', 'weatherCode', 'maxTemperature', 'minTemperature', 'humidity', 'windSpeed', 'precipitationProbability'];
  return typeof data.time === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(data.time) &&
    numericFields.every(key => typeof data[key] === 'number' && Number.isFinite(data[key]));
}

export async function getWeather(latitude = 30.57, longitude = 104.07, signal?: AbortSignal): Promise<WeatherResponse> {
  const data = await requestJson(`/api/weather?latitude=${latitude}&longitude=${longitude}`, signal);
  if (!isWeatherResponse(data)) {
    throw new Error('天气接口缺少有效的时间或天气数值。');
  }
  return data;
}
