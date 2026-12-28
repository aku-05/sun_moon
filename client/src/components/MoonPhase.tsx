import moonImage from '../assets/moon.png';

interface Props {
  angle: number;
  size: number;
  isSouth?: boolean;
}

export default function MoonPhase({ angle, size, isSouth = false }: Props) {
  const isWaxing = angle < 180;
  const cos = Math.cos((angle * Math.PI) / 180);
  const width = Math.abs(cos) * 50;

  // dark half + the curve between the dark and the bright part
  const shadow = `M 50 0 A 50 50 0 0 0 50 100 A ${width} 50 0 0 ${cos > 0 ? 0 : 1} 50 0`;

  return (
    <svg className="moon-phase" viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <g transform={isSouth ? 'rotate(180 50 50)' : undefined}>
        <image href={moonImage} width="100" height="100" />
        <path d={shadow} className="moon-shadow" transform={isWaxing ? undefined : 'matrix(-1 0 0 1 100 0)'} />
      </g>
    </svg>
  );
}
