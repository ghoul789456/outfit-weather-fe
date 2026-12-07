import { requestJson } from "./api";

export type City = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string | null;
  admin1: string | null;
  admin2: string | null;
  admin3: string | null;
};

function isCity(value: unknown): value is City {
  if (typeof value !== "object" || value === null) return false;
  const city = value as Record<string, unknown>;
  return typeof city.id === "number" && typeof city.name === "string" &&
    typeof city.latitude === "number" && Number.isFinite(city.latitude) && Math.abs(city.latitude) <= 90 &&
    typeof city.longitude === "number" && Number.isFinite(city.longitude) && Math.abs(city.longitude) <= 180 &&
    [city.country, city.admin1, city.admin2, city.admin3].every(value => value === null || typeof value === "string");
}

export async function searchCities(keyword: string, signal?: AbortSignal): Promise<City[]> {
  const cleaned = keyword.trim();
  if (cleaned.length < 2 || cleaned.length > 100) {
    throw new Error("搜索关键词长度必须在 2 到 100 个字符之间");
  }
  const data = await requestJson(`/api/cities?keyword=${encodeURIComponent(cleaned)}`, signal);
  if (!Array.isArray(data) || !data.every(isCity)) {
    throw new Error("城市接口返回格式不符合预期。");
  }
  return data;
}
