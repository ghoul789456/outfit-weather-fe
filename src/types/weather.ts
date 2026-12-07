export type City = {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
};

export type HourlyWeather = {
  time: string;
  temperature: number;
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
  /** Optional: the current-weather endpoint may not include an hourly forecast. */
  hourly?: HourlyWeather[];
};
