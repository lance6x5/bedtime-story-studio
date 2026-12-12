/**
 * Small inline SVG icons, drawn with one soft round stroke so they sit with
 * the picture-book type (decorative: always paired with visible or
 * screen-reader text).
 */
const PATHS = {
  lock: 'M7 11V8a5 5 0 0 1 10 0v3 M6 11h12v9.5H6z M12 15v2',
  unlock: 'M7 11V8a5 5 0 0 1 9.7-1.7 M6 11h12v9.5H6z M12 15v2',
  star: 'M12 3.2l2.5 5.3 5.6.7-4.1 3.9 1.1 5.6L12 16l-5.1 2.7 1.1-5.6-4.1-3.9 5.6-.7z',
  play: 'M8 5.5v13l10.5-6.5z',
  pause: 'M8.5 5.5v13 M15.5 5.5v13',
  stop: 'M7 7h10v10H7z',
  prev: 'M14.5 5.5 8 12l6.5 6.5',
  next: 'M9.5 5.5 16 12l-6.5 6.5',
  back: 'M19 12H5.5 M11 6l-6 6 6 6',
  moon: 'M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z',
  print: 'M7 9V3.5h10V9 M7 17H4.5v-7.5h15V17H17 M7 14h10v6.5H7z',
  trash: 'M4.5 6.5h15 M9.5 6.5V4h5v2.5 M6.5 6.5l1 14h9l1-14 M10 10.5v6 M14 10.5v6',
  book: 'M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z M12 6.5V20',
  sparkle: 'M12 3.5c.6 4.2 2.6 6.4 7 7-4.4.7-6.4 2.8-7 7-.6-4.2-2.6-6.3-7-7 4.4-.6 6.4-2.8 7-7z M18.5 3v3 M17 4.5h3',
  voice: 'M4.5 9.5h3.5l4.5-4v13l-4.5-4H4.5z M15.5 9a4 4 0 0 1 0 6 M18 6.5a7.5 7.5 0 0 1 0 11',
  shuffle: 'M3.5 7h3.5c4.5 0 5.5 10 10 10h3 M17.5 14.5 20 17l-2.5 2.5 M3.5 17h3.5c1.6 0 2.7-1.3 3.6-3 M14 10c.9-1.7 2-3 3.5-3H20 M17.5 4.5 20 7l-2.5 2.5',
  textSmaller: 'M3.5 18l4-11 4 11 M5 14h5 M14.5 12.5h6',
  textLarger: 'M3.5 18l4-11 4 11 M5 14h5 M14.5 12.5h6 M17.5 9.5v6',
  bookmark: 'M7 3.5h10v17l-5-3.5-5 3.5z',
  close: 'M6.5 6.5l11 11 M17.5 6.5l-11 11',
  heartbook: 'M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z',
  download: 'M12 4v11 M7.5 10.5 12 15l4.5-4.5 M5 19.5h14',
  upload: 'M12 15V4 M7.5 8.5 12 4l4.5 4.5 M5 19.5h14',
};

/** Icons drawn as filled shapes rather than outlines. */
const FILLED = new Set(['play']);

export default function Icon({ name, size = 20, className = '' }) {
  const filled = FILLED.has(name);
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={PATHS[name]}
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
