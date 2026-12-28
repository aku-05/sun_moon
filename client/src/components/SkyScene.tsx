import { useState } from 'react';
import type { CSSProperties, MouseEvent } from 'react';
import sunImage from '../assets/sun.png';
import { getSkyState, getSunProgress } from '../lib/sky';
import type { SkyInfo } from '../types';
import MoonPhase from './MoonPhase';
import Stars from './Stars';

interface ShootingStar {
  id: number;
  x: number;
  y: number;
  angle: number;
}

interface Props {
  sky: SkyInfo | null;
  minutes: number;
  isSouth: boolean;
}

export default function SkyScene({ sky, minutes, isSouth }: Props) {
  const [shootingStars, setShootingStars] = useState<ShootingStar[]>([]);

  const state = sky ? getSkyState(sky.sun, minutes) : 'night';
  const progress = sky ? getSunProgress(sky.sun, minutes) : -1;

  // the sun goes from the left to the right, and is the highest at noon
  const sunStyle: CSSProperties = {
    left: `${10 + progress * 80}%`,
    top: `${100 - Math.sin(progress * Math.PI) * 68}%`,
  };

  // shooting stars
  function handleClick(e: MouseEvent<HTMLDivElement>) {
    if (state === 'day') return;

    const box = e.currentTarget.getBoundingClientRect();
    const star = {
      id: Date.now() + Math.random(),
      x: e.clientX - box.left,
      y: e.clientY - box.top,
      angle: Math.random() * 30 + 20,
    };

    setShootingStars(list => [...list, star]);
  }

  function removeStar(id: number) {
    setShootingStars(list => list.filter(star => star.id !== id));
  }

  return (
    <div className={`scene ${state}`} onClick={handleClick}>
      <div className="sky-color sky-night" />
      <div className="sky-color sky-twilight" />
      <div className="sky-color sky-day" />
      <Stars />

      {sky && progress > -0.15 && progress < 1.15 && (
        <div className="sun" style={sunStyle}>
          <img src={sunImage} alt="" />
        </div>
      )}

      {sky && (
        <div className="moon">
          <MoonPhase angle={sky.moon.angle} size={300} isSouth={isSouth} />
        </div>
      )}

      {shootingStars.map(star => (
        <span
          key={star.id}
          className="shoot"
          style={{ left: star.x, top: star.y, '--angle': `${star.angle}deg` } as CSSProperties}
          onAnimationEnd={() => removeStar(star.id)}
        />
      ))}

      <svg className="hills" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
        <path className="hill-back" d="M0 90 C 180 20 330 60 520 84 S 860 20 1060 58 S 1330 100 1440 50 V160 H0 Z" />
        <path className="hill-front" d="M0 120 C 220 150 380 70 640 104 S 1040 150 1200 108 S 1380 96 1440 118 V160 H0 Z" />
      </svg>
    </div>
  );
}
