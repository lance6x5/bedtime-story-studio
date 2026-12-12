import { moonPhasePath } from '../lib/moon.js';

/**
 * The progress moon: the dark disc is always there, the lit part waxes with
 * `phase` (0 new, 1 full). Decorative; pair it with visible text.
 */
export default function Moon({ phase, size = 40, className = '' }) {
  return (
    <svg className={`moon ${className}`} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <circle cx="20" cy="20" r="16" className="moon-dark" />
      <path d={moonPhasePath(phase, 16, 20, 20)} className="moon-lit" />
      <circle cx="20" cy="20" r="16" className="moon-rim" fill="none" />
    </svg>
  );
}

/** A few hand-drawn gold stars. They glow once when they arrive, then rest. */
export const STAR =
  'M0 -9.6Q0.7 -6.3 2.4 -3.3Q5.5 -2.3 8.7 -2.3Q5.9 -1 3.6 1.2Q4.2 4.5 5.8 7.4Q3.1 5.4 0 4.3Q-2.9 5.2 -5.4 6.9Q-4.1 4.2 -3.7 1.2Q-6 -1 -8.9 -2.4Q-5.6 -2.3 -2.4 -3.2Q-0.7 -6.2 0 -9.6Z';
export function Stars({ points, className = '' }) {
  return (
    <svg className={`stars ${className}`} viewBox="0 0 200 60" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
      {points.map(([x, y, s, r], i) => (
        <path key={i} className="star" style={{ animationDelay: `${i * 180}ms` }} d={STAR} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />
      ))}
    </svg>
  );
}
