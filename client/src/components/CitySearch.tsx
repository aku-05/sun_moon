import { useEffect, useState } from 'react';
import { searchCities } from '../lib/api';
import type { City } from '../types';

interface Props {
  onSelect: (city: City) => void;
}

export default function CitySearch({ onSelect }: Props) {
  const [text, setText] = useState('');
  const [cities, setCities] = useState<City[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const name = text.trim();
    setCities([]);
    setMessage('');

    if (name.length < 2) return;

    // wait 400ms after the user stops typing
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const result = await searchCities(name, controller.signal);
        setCities(result);
        setMessage(result.length === 0 ? 'No cities found. Check the spelling.' : '');
      } catch {
        if (!controller.signal.aborted) setMessage('City search is not available. Try again.');
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text]);

  function handleSelect(city: City) {
    onSelect(city);
    setText('');
  }

  return (
    <div className="search">
      <label htmlFor="city">Find a city</label>
      <input
        id="city"
        type="search"
        value={text}
        placeholder="Tokyo, Paris, Bishkek"
        autoComplete="off"
        onChange={e => setText(e.target.value)}
      />

      {cities.length > 0 && (
        <ul className="results">
          {cities.map(city => (
            <li key={city.id}>
              <button type="button" onClick={() => handleSelect(city)}>
                <strong>{city.name}</strong>
                <span>{city.region}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="search-message" role="status">{message}</p>
    </div>
  );
}
