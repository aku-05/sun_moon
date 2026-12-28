import type { City } from '../types';

const favouritesKey = 'sun-moon-favourites';

export function loadFavourites(): City[] {
  try {
    const saved = JSON.parse(localStorage.getItem(favouritesKey) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function saveFavourites(cities: City[]) {
  try {
    localStorage.setItem(favouritesKey, JSON.stringify(cities));
  } catch {
    // ignore: the list still works until the page is closed
  }
}
