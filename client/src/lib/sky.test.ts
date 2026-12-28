import { describe, expect, it } from 'vitest';
import type { SunInfo } from '../types';
import { formatLength, formatMinutes, getCityMinutes, getSkyState, getSunProgress, toMinutes } from './sky';

const winter: SunInfo = {
  sunrise: '2026-12-28T07:55:32-05:00',
  sunset: '2026-12-28T16:57:40-05:00',
  solarNoon: '2026-12-28T12:26:33-05:00',
  dayLengthMinutes: 542,
  status: 'normal',
};

// the sun goes down after midnight
const lateSunset: SunInfo = {
  sunrise: '2026-06-21T02:55:00+00:00',
  sunset: '2026-06-22T00:04:00+00:00',
  solarNoon: '2026-06-21T13:29:00+00:00',
  dayLengthMinutes: 1269,
  status: 'normal',
};

describe('time', () => {
  it('reads and writes minutes', () => {
    expect(toMinutes('2026-12-28T07:55:32-05:00')).toBe(475);
    expect(formatMinutes(475)).toBe('07:55');
    expect(formatLength(542)).toBe('9 h 2 min');
  });

  it('gets the time in a city', () => {
    const now = new Date('2026-12-28T21:30:00Z');
    expect(getCityMinutes('America/Toronto', now)).toBe(16 * 60 + 30);
    expect(getCityMinutes('Asia/Bishkek', now)).toBe(3 * 60 + 30);
  });
});

describe('sky', () => {
  it('knows day, twilight and night', () => {
    expect(getSkyState(winter, 12 * 60)).toBe('day');
    expect(getSkyState(winter, 8 * 60)).toBe('twilight');
    expect(getSkyState(winter, 17 * 60 + 10)).toBe('twilight');
    expect(getSkyState(winter, 23 * 60)).toBe('night');
    expect(getSkyState(winter, 2 * 60)).toBe('night');
  });

  it('works when the sunset is after midnight', () => {
    expect(getSkyState(lateSunset, 23 * 60)).toBe('day');
    expect(getSkyState(lateSunset, 5)).toBe('twilight');
    expect(getSkyState(lateSunset, 90)).toBe('night');
  });

  it('puts the sun in the middle at noon', () => {
    expect(getSunProgress(winter, 12 * 60 + 26)).toBeCloseTo(0.5, 2);
    expect(getSunProgress(winter, 475)).toBeCloseTo(0, 2);
  });

  it('works for polar day and polar night', () => {
    const polar = { ...winter, sunrise: null, sunset: null };
    expect(getSkyState({ ...polar, status: 'polar day' }, 0)).toBe('day');
    expect(getSkyState({ ...polar, status: 'polar night' }, 720)).toBe('night');
  });
});
