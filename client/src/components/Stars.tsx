import { useMemo } from 'react';
import type { CSSProperties } from 'react';

export default function Stars() {
  const stars = useMemo(() => {
    const list: CSSProperties[] = [];

    for (let i = 0; i < 100; i++) {
      const size = Math.random() * 2 + 0.5;

      list.push({
        width: size,
        height: size,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        animationDelay: `${(Math.random() * 4).toFixed(1)}s`,
        '--o': (Math.random() * 0.6 + 0.2).toFixed(2),
        '--d': `${(Math.random() * 3 + 1).toFixed(1)}s`,
      } as CSSProperties);
    }

    return list;
  }, []);

  return (
    <div className="stars">
      {stars.map((style, index) => <span key={index} className="star" style={style} />)}
    </div>
  );
}
