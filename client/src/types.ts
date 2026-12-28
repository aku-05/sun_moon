export interface City {
  id: number;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
  timeZone: string;
}

export interface SunInfo {
  sunrise: string | null;
  sunset: string | null;
  solarNoon: string;
  dayLengthMinutes: number;
  status: 'normal' | 'polar day' | 'polar night';
}

export interface MoonInfo {
  phase: string;
  angle: number;
  illumination: number;
  nextNewMoon: string;
  nextFullMoon: string;
}

export interface SkyInfo {
  date: string;
  timeZone: string;
  sun: SunInfo;
  moon: MoonInfo;
}

export interface MoonDay {
  date: string;
  phase: string;
  angle: number;
  illumination: number;
}

export type SkyState = 'day' | 'twilight' | 'night';
