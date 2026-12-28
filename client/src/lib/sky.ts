import type { SkyState, SunInfo } from '../types';

export const minutesInDay = 24 * 60;
const twilightMinutes = 35;

// "2026-12-28T07:55:32-05:00" -> 475
export function toMinutes(time: string): number {
  return Number(time.slice(11, 13)) * 60 + Number(time.slice(14, 16));
}

export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function formatLength(minutes: number): string {
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

export function getCityMinutes(timeZone: string, now = new Date()): number {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(now);

  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

// 0 = sunrise, 1 = sunset, less than 0 or more than 1 = the sun is down
export function getSunProgress(sun: SunInfo, minutes: number): number {
  if (sun.status === 'polar night') return -1;
  if (sun.status === 'polar day') return minutes / minutesInDay;

  const noon = toMinutes(sun.solarNoon);
  let fromNoon = minutes - noon;

  // near midnight the closest noon can be yesterday or tomorrow
  if (fromNoon > minutesInDay / 2) fromNoon -= minutesInDay;
  if (fromNoon < -minutesInDay / 2) fromNoon += minutesInDay;

  return 0.5 + fromNoon / sun.dayLengthMinutes;
}

export function getSkyState(sun: SunInfo, minutes: number): SkyState {
  if (sun.status === 'polar night') return 'night';
  if (sun.status === 'polar day') return 'day';

  const progress = getSunProgress(sun, minutes);
  const fromEdge = Math.min(Math.abs(progress), Math.abs(progress - 1)) * sun.dayLengthMinutes;

  if (fromEdge <= twilightMinutes) return 'twilight';
  return progress > 0 && progress < 1 ? 'day' : 'night';
}
