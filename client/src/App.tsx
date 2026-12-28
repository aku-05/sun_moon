import { useEffect, useState } from 'react';
import CitySearch from './components/CitySearch';
import MoonCalendar from './components/MoonCalendar';
import SkyScene from './components/SkyScene';
import { getSky } from './lib/api';
import { formatLength, formatMinutes, getCityMinutes, toMinutes } from './lib/sky';
import { loadFavourites, saveFavourites } from './lib/storage';
import type { City, SkyInfo } from './types';

const defaultCity: City = {
  id: 6058560,
  name: 'London',
  region: 'Ontario, Canada',
  latitude: 42.98339,
  longitude: -81.23304,
  timeZone: 'America/Toronto',
};

function formatDate(date: string) {
  return new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-CA', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export default function App() {
  const [favourites, setFavourites] = useState<City[]>(loadFavourites);
  const [city, setCity] = useState<City>(favourites[0] ?? defaultCity);
  const [sky, setSky] = useState<SkyInfo | null>(null);
  const [error, setError] = useState('');
  const [isSlow, setIsSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const [chosenMinutes, setChosenMinutes] = useState<number | null>(null);

  const minutes = chosenMinutes ?? getCityMinutes(city.timeZone, now);
  const isSouth = city.latitude < 0;
  const isFavourite = favourites.some(item => item.id === city.id);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => setIsSlow(true), 4000);

    setSky(null);
    setError('');
    setIsSlow(false);

    getSky(city, controller.signal)
      .then(setSky)
      .catch(() => {
        if (!controller.signal.aborted) setError('Could not load the sky for this city.');
      })
      .finally(() => clearTimeout(timer));

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [city, attempt]);

  function selectCity(newCity: City) {
    setCity(newCity);
    setChosenMinutes(null);
  }

  function toggleFavourite() {
    const list = isFavourite
      ? favourites.filter(item => item.id !== city.id)
      : [...favourites, city];

    setFavourites(list);
    saveFavourites(list);
  }

  return (
    <>
      <header>
        <h1>Sun &amp; Moon</h1>
        <CitySearch onSelect={selectCity} />
      </header>

      <main>
        <SkyScene sky={sky} minutes={minutes} isSouth={isSouth} />

        <section className="city">
          <div>
            <h2>{city.name}</h2>
            <p>{city.region}{sky && ` · ${formatDate(sky.date)}`}</p>
          </div>
          <button type="button" className="favourite" onClick={toggleFavourite} aria-pressed={isFavourite}>
            {isFavourite ? '★ Saved' : '☆ Save city'}
          </button>
        </section>

        {favourites.length > 0 && (
          <nav className="favourites" aria-label="Saved cities">
            {favourites.map(item => (
              <button
                key={item.id}
                type="button"
                aria-current={item.id === city.id}
                onClick={() => selectCity(item)}
              >
                {item.name}
              </button>
            ))}
          </nav>
        )}

        {!sky && !error && (
          <p className="loading" role="status">
            Reading the sky…
            {isSlow && ' The free server is waking up. This can take a minute.'}
          </p>
        )}

        {error && (
          <p className="error" role="alert">
            {error} <button type="button" onClick={() => setAttempt(attempt + 1)}>Try again</button>
          </p>
        )}

        {sky && (
          <>
            <section className="time">
              <label htmlFor="time">
                {chosenMinutes === null ? 'Local time now' : 'Chosen time'} <strong>{formatMinutes(minutes)}</strong>
              </label>
              <input
                id="time"
                type="range"
                min="0"
                max="1439"
                value={minutes}
                aria-valuetext={formatMinutes(minutes)}
                onChange={e => setChosenMinutes(Number(e.target.value))}
              />
              <button type="button" onClick={() => setChosenMinutes(null)} disabled={chosenMinutes === null}>
                Back to now
              </button>
            </section>

            <div className="details">
              <section>
                <h2>Sun</h2>
                {sky.sun.status === 'normal' ? (
                  <dl>
                    <div><dt>Sunrise</dt><dd>{formatMinutes(toMinutes(sky.sun.sunrise!))}</dd></div>
                    <div><dt>Sunset</dt><dd>{formatMinutes(toMinutes(sky.sun.sunset!))}</dd></div>
                    <div><dt>Day length</dt><dd>{formatLength(sky.sun.dayLengthMinutes)}</dd></div>
                  </dl>
                ) : (
                  <p>{sky.sun.status === 'polar day' ? 'The sun does not set today.' : 'The sun does not rise today.'}</p>
                )}
              </section>

              <section>
                <h2>Moon</h2>
                <dl>
                  <div><dt>Phase</dt><dd>{sky.moon.phase}</dd></div>
                  <div><dt>Bright part</dt><dd>{sky.moon.illumination}%</dd></div>
                  <div><dt>Next full moon</dt><dd>{formatDate(sky.moon.nextFullMoon)}</dd></div>
                  <div><dt>Next new moon</dt><dd>{formatDate(sky.moon.nextNewMoon)}</dd></div>
                </dl>
              </section>

              <MoonCalendar key={sky.date} today={sky.date} timeZone={city.timeZone} isSouth={isSouth} />
            </div>
          </>
        )}
      </main>

      <footer>
        <p>
          City search by <a href="https://open-meteo.com/">Open-Meteo</a> and <a href="https://www.geonames.org/">GeoNames</a>.
        </p>
        <p><a href="https://aku-05.github.io/">Akyikat Kurmanbekova</a></p>
      </footer>
    </>
  );
}
