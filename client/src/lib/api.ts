import type { City, MoonDay, SkyInfo } from '../types';

const apiUrl = import.meta.env.VITE_API_URL ?? '';
const citySearchUrl = 'https://geocoding-api.open-meteo.com/v1/search';

interface CityResult {
  id: number;
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return await response.json();
}

export function getSky(city: City, signal?: AbortSignal): Promise<SkyInfo> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    timeZone: city.timeZone,
  });

  return getJson<SkyInfo>(`${apiUrl}/api/sky?${params}`, signal);
}

export function getCalendar(year: number, month: number, timeZone: string, signal?: AbortSignal): Promise<MoonDay[]> {
  const params = new URLSearchParams({ year: String(year), month: String(month), timeZone });

  return getJson<MoonDay[]>(`${apiUrl}/api/sky/calendar?${params}`, signal);
}

export async function searchCities(name: string, signal?: AbortSignal): Promise<City[]> {
  const params = new URLSearchParams({ name, count: '6', language: 'en' });
  const data = await getJson<{ results?: CityResult[] }>(`${citySearchUrl}?${params}`, signal);

  return (data.results ?? [])
    .filter(result => result.timezone)
    .map(result => ({
      id: result.id,
      name: result.name,
      region: [result.admin1, result.country].filter(Boolean).join(', '),
      latitude: result.latitude,
      longitude: result.longitude,
      timeZone: result.timezone!,
    }));
}
