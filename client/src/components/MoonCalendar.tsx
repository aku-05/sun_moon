import { useEffect, useState } from 'react';
import { getCalendar } from '../lib/api';
import type { MoonDay } from '../types';
import MoonPhase from './MoonPhase';

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface Props {
  today: string;
  timeZone: string;
  isSouth: boolean;
}

export default function MoonCalendar({ today, timeZone, isSouth }: Props) {
  const [month, setMonth] = useState(today.slice(0, 7));
  const [days, setDays] = useState<MoonDay[]>([]);
  const [error, setError] = useState('');

  const [year, monthNumber] = month.split('-').map(Number);
  const title = new Date(Date.UTC(year, monthNumber - 1)).toLocaleDateString('en-CA', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  useEffect(() => {
    const controller = new AbortController();
    setError('');

    getCalendar(year, monthNumber, timeZone, controller.signal)
      .then(setDays)
      .catch(() => {
        if (!controller.signal.aborted) setError('Could not load the calendar. Try another month.');
      });

    return () => controller.abort();
  }, [year, monthNumber, timeZone]);

  function changeMonth(step: number) {
    const date = new Date(Date.UTC(year, monthNumber - 1 + step));
    setMonth(date.toISOString().slice(0, 7));
  }

  // empty places before the first day, the week starts on Monday
  const firstDay = (new Date(Date.UTC(year, monthNumber - 1)).getUTCDay() + 6) % 7;

  return (
    <section className="calendar">
      <div className="calendar-head">
        <h2>{title}</h2>
        <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month">←</button>
        <button type="button" onClick={() => changeMonth(1)} aria-label="Next month">→</button>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="week-days" aria-hidden="true">
        {weekDays.map(day => <span key={day}>{day}</span>)}
      </div>

      <ol className="days">
        {days.map((day, index) => (
          <li
            key={day.date}
            className={day.date === today ? 'today' : ''}
            style={index === 0 ? { gridColumnStart: firstDay + 1 } : undefined}
            title={`${day.phase}, ${day.illumination}%`}
          >
            <span>{Number(day.date.slice(8))}</span>
            <MoonPhase angle={day.angle} size={36} isSouth={isSouth} />
            <small>{day.phase === 'Full Moon' || day.phase === 'New Moon' ? day.phase.split(' ')[0] : ''}</small>
          </li>
        ))}
      </ol>
    </section>
  );
}
