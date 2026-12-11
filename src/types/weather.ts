export type City = {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
};

export type HourlyWeather = {
  /** City-local ISO timestamp without an offset. */
  time: string;
  temperature: number | null;
};

export type HourlyForecast = {
  date: string;
  timezone: string;
  points: HourlyWeather[];
};

/** View model: adapt the backend response here rather than coupling UI to its fields. */
export type TodayWeather = {
  city: City;
  date: string;
  updatedAt: string;
  condition: 'cloudy' | 'sunny' | 'overcast' | 'fog' | 'rainy' | 'snow' | 'thunderstorm' | 'unknown';
  conditionLabel: string;
  temperature: number;
  feelsLike: number;
  high: number;
  low: number;
  humidity: number;
  windSpeed: number;
  precipitationProbability: number;
};
