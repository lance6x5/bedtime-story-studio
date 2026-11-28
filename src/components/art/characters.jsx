/**
 * Original SVG characters for Moonpage illustrations. Each is drawn with its
 * feet at (0, 0) and extends upwards, so the scene can place it on the
 * ground with a translate(). All artwork is original to Moonpage.
 */

export function Bunny() {
  return (
    <g className="mp-bob">
      <ellipse cx="0" cy="-2" rx="22" ry="5" fill="#000" opacity=".12" />
      <circle cx="-22" cy="-20" r="8" fill="#ffffff" />
      <ellipse cx="0" cy="-22" rx="22" ry="20" fill="#d9d4e6" />
      <ellipse cx="2" cy="-18" rx="12" ry="12" fill="#f4f1fa" />
      <g className="mp-ear">
        <ellipse cx="-8" cy="-74" rx="6" ry="20" fill="#d9d4e6" transform="rotate(-10 -8 -74)" />
        <ellipse cx="-8" cy="-74" rx="3" ry="14" fill="#f6b8c8" transform="rotate(-10 -8 -74)" />
      </g>
      <ellipse cx="9" cy="-74" rx="6" ry="20" fill="#d9d4e6" transform="rotate(12 9 -74)" />
      <ellipse cx="9" cy="-74" rx="3" ry="14" fill="#f6b8c8" transform="rotate(12 9 -74)" />
      <circle cx="0" cy="-48" r="17" fill="#e4e0ef" />
      <circle cx="-6" cy="-50" r="2.6" fill="#2a2350" />
      <circle cx="7" cy="-50" r="2.6" fill="#2a2350" />
      <circle cx="-5.3" cy="-51" r=".9" fill="#fff" />
      <circle cx="7.7" cy="-51" r=".9" fill="#fff" />
      <ellipse cx="1" cy="-43" rx="2.6" ry="2" fill="#f08aa8" />
      <path d="M-3 -40 q4 3 8 0" stroke="#2a2350" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <circle cx="-11" cy="-43" r="3" fill="#f6b8c8" opacity=".7" />
      <circle cx="13" cy="-43" r="3" fill="#f6b8c8" opacity=".7" />
      <ellipse cx="-10" cy="-3" rx="8" ry="4" fill="#f4f1fa" />
      <ellipse cx="10" cy="-3" rx="8" ry="4" fill="#f4f1fa" />
    </g>
  );
}

export function Robot() {
  return (
    <g className="mp-bob">
      <ellipse cx="0" cy="-2" rx="24" ry="5" fill="#000" opacity=".12" />
      <circle cx="-12" cy="-8" r="7" fill="#4b4f6e" />
      <circle cx="12" cy="-8" r="7" fill="#4b4f6e" />
      <circle cx="-12" cy="-8" r="2.5" fill="#a9aed0" />
      <circle cx="12" cy="-8" r="2.5" fill="#a9aed0" />
      <rect x="-20" y="-44" width="40" height="34" rx="9" fill="#5cc8c2" />
      <rect x="-11" y="-36" width="22" height="14" rx="4" fill="#e8fbfa" />
      <circle cx="-5" cy="-29" r="2.5" fill="#f2c14e" />
      <circle cx="4" cy="-29" r="2.5" fill="#f08aa8" />
      <rect x="-28" y="-40" width="8" height="18" rx="4" fill="#48aea9" />
      <rect x="20" y="-40" width="8" height="18" rx="4" fill="#48aea9" />
      <rect x="-17" y="-76" width="34" height="28" rx="9" fill="#7dd8d2" />
      <rect x="-12" y="-70" width="24" height="15" rx="6" fill="#20304a" />
      <circle cx="-5" cy="-63" r="3.2" fill="#9ff3ff" />
      <circle cx="6" cy="-63" r="3.2" fill="#9ff3ff" />
      <path d="M-3 -58 q3 2 6 0" stroke="#9ff3ff" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <rect x="-1.5" y="-86" width="3" height="10" fill="#48aea9" />
      <circle className="mp-blink" cx="0" cy="-88" r="4.5" fill="#6aa8ff" />
    </g>
  );
}

export function Dragon() {
  return (
    <g className="mp-bob">
      <ellipse cx="0" cy="-2" rx="26" ry="5" fill="#000" opacity=".12" />
      <path d="M16 -14 q24 4 26 -14 q2 -6 -4 -4 q-4 10 -20 8 z" fill="#ee8fa6" />
      <path d="M38 -32 l6 -4 l-1 7 z" fill="#f7c8d4" />
      <g className="mp-flap">
        <path d="M-10 -44 q-26 -22 -30 -2 q8 -4 12 2 q6 -6 12 0 z" fill="#f7c8d4" />
      </g>
      <ellipse cx="0" cy="-24" rx="22" ry="22" fill="#ee8fa6" />
      <ellipse cx="2" cy="-20" rx="13" ry="15" fill="#ffe2b8" />
      <path d="M-4 -30 h12 M-5 -24 h14 M-4 -18 h12" stroke="#f5c98f" strokeWidth="1.4" />
      <g className="mp-flap mp-flap-b">
        <path d="M10 -46 q24 -24 30 -4 q-8 -3 -12 3 q-6 -6 -12 1 z" fill="#f7c8d4" />
      </g>
      <circle cx="0" cy="-56" r="18" fill="#f19db1" />
      <path d="M-10 -70 l-3 -10 l8 6 z M8 -71 l4 -10 l3 11 z" fill="#ffe2b8" />
      <circle cx="-6" cy="-58" r="3.6" fill="#2a2350" />
      <circle cx="7" cy="-58" r="3.6" fill="#2a2350" />
      <circle cx="-5" cy="-59.4" r="1.2" fill="#fff" />
      <circle cx="8" cy="-59.4" r="1.2" fill="#fff" />
      <ellipse cx="1" cy="-48" rx="9" ry="5" fill="#f7b3c3" />
      <circle cx="-2" cy="-49" r="1" fill="#b65b75" />
      <circle cx="4" cy="-49" r="1" fill="#b65b75" />
      <ellipse cx="-11" cy="-3" rx="7" ry="4" fill="#e17d96" />
      <ellipse cx="11" cy="-3" rx="7" ry="4" fill="#e17d96" />
    </g>
  );
}

export function Explorer() {
  return (
    <g className="mp-bob">
      <ellipse cx="0" cy="-2" rx="22" ry="5" fill="#000" opacity=".12" />
      <rect x="-24" y="-46" width="12" height="26" rx="4" fill="#b9bfd9" />
      <rect x="-15" y="-46" width="30" height="34" rx="10" fill="#f3f4fb" />
      <rect x="-6" y="-38" width="12" height="8" rx="2" fill="#6aa8ff" />
      <circle cx="-3" cy="-34" r="1.4" fill="#f2c14e" />
      <circle cx="2" cy="-34" r="1.4" fill="#f08aa8" />
      <rect x="-13" y="-14" width="11" height="13" rx="4" fill="#e3e5f3" />
      <rect x="2" y="-14" width="11" height="13" rx="4" fill="#e3e5f3" />
      <rect x="-14" y="-4" width="12" height="5" rx="2" fill="#7b7fa6" />
      <rect x="2" y="-4" width="12" height="5" rx="2" fill="#7b7fa6" />
      <rect x="13" y="-44" width="8" height="20" rx="4" fill="#e3e5f3" transform="rotate(-25 17 -44)" />
      <circle cx="0" cy="-64" r="19" fill="#f3f4fb" stroke="#c9cde6" strokeWidth="2" />
      <ellipse cx="1" cy="-64" rx="13" ry="11" fill="#2b3566" />
      <circle cx="-4" cy="-65" r="2.2" fill="#ffe7c2" />
      <circle cx="5" cy="-65" r="2.2" fill="#ffe7c2" />
      <path d="M-2 -60 q3 2 6 0" stroke="#ffe7c2" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <path d="M-8 -71 q4 -3 9 -2" stroke="#ffffff" strokeWidth="2" opacity=".6" fill="none" strokeLinecap="round" />
      <rect x="-1" y="-88" width="2" height="6" fill="#c9cde6" />
      <circle className="mp-blink" cx="0" cy="-89" r="2.6" fill="#f2c14e" />
    </g>
  );
}

/** Hero for "Make your own": a friendly star sprite. */
export function Sprite() {
  return (
    <g className="mp-bob">
      <ellipse cx="0" cy="-2" rx="20" ry="5" fill="#000" opacity=".12" />
      <path
        d="M0 -82 L10 -58 L36 -56 L16 -40 L23 -14 L0 -28 L-23 -14 L-16 -40 L-36 -56 L-10 -58 Z"
        fill="#f6d36b"
        stroke="#e9b93e"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="-6" cy="-50" r="2.8" fill="#2a2350" />
      <circle cx="6" cy="-50" r="2.8" fill="#2a2350" />
      <path d="M-4 -43 q4 3 8 0" stroke="#2a2350" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <circle cx="-11" cy="-44" r="3" fill="#f6a6a0" opacity=".7" />
      <circle cx="11" cy="-44" r="3" fill="#f6a6a0" opacity=".7" />
      <path d="M-8 -14 v10 M8 -14 v10" stroke="#e9b93e" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

/** The child (hero's friend): a neutral child in star pyjamas. */
export function Friend() {
  return (
    <g className="mp-bob mp-bob-b">
      <ellipse cx="0" cy="-2" rx="18" ry="5" fill="#000" opacity=".12" />
      <rect x="-11" y="-20" width="9" height="18" rx="4" fill="#7c6fd6" />
      <rect x="2" y="-20" width="9" height="18" rx="4" fill="#7c6fd6" />
      <rect x="-15" y="-52" width="30" height="36" rx="11" fill="#8f83e6" />
      <path d="M-6 -42 l1.5 3 3.2.4 -2.3 2.2.6 3.2 -3 -1.6 -3 1.6.6 -3.2 -2.3 -2.2 3.2 -.4z" fill="#f6d36b" />
      <path d="M7 -30 l1.2 2.4 2.6.3 -1.9 1.8.5 2.6 -2.4 -1.3 -2.4 1.3.5 -2.6 -1.9 -1.8 2.6 -.3z" fill="#f6d36b" />
      <rect x="-22" y="-50" width="8" height="22" rx="4" fill="#8f83e6" transform="rotate(14 -18 -50)" />
      <rect x="14" y="-50" width="8" height="22" rx="4" fill="#8f83e6" transform="rotate(-14 18 -50)" />
      <circle cx="0" cy="-66" r="15" fill="#e8b48f" />
      <path d="M-15 -68 q2 -16 15 -16 q14 0 15 15 q-8 -8 -16 -8 q-8 0 -14 9z" fill="#5a3b2e" />
      <circle cx="-5" cy="-65" r="2" fill="#2a2350" />
      <circle cx="5" cy="-65" r="2" fill="#2a2350" />
      <path d="M-3 -59 q3 2.5 6 0" stroke="#2a2350" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <circle cx="-9" cy="-60" r="2.6" fill="#f08aa8" opacity=".5" />
      <circle cx="9" cy="-60" r="2.6" fill="#f08aa8" opacity=".5" />
    </g>
  );
}

export function Owl() {
  return (
    <g>
      <ellipse cx="0" cy="-20" rx="14" ry="18" fill="#a07a5a" />
      <ellipse cx="0" cy="-16" rx="9" ry="11" fill="#e9d3b4" />
      <circle cx="-6" cy="-28" r="6" fill="#fff" />
      <circle cx="6" cy="-28" r="6" fill="#fff" />
      <circle className="mp-blink-slow" cx="-6" cy="-28" r="3" fill="#2a2350" />
      <circle className="mp-blink-slow" cx="6" cy="-28" r="3" fill="#2a2350" />
      <path d="M-2 -23 l2 4 l2 -4z" fill="#f2a541" />
      <path d="M-12 -36 l-2 -6 l7 3z M12 -36 l2 -6 l-7 3z" fill="#a07a5a" />
      <path d="M-5 -2 v3 M5 -2 v3" stroke="#f2a541" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

export function Cat() {
  return (
    <g>
      <path d="M14 -6 q18 -2 14 -22" stroke="#f2a35e" strokeWidth="5" fill="none" strokeLinecap="round" className="mp-tail" />
      <ellipse cx="0" cy="-12" rx="16" ry="12" fill="#f2a35e" />
      <circle cx="-8" cy="-28" r="11" fill="#f5b375" />
      <path d="M-17 -33 l1 -10 l7 6z M1 -34 l-1 -10 l-6 6z" fill="#f5b375" />
      <path d="M-12 -28 q2 -2 4 0 M-5 -28 q2 -2 4 0" stroke="#2a2350" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <circle cx="-8" cy="-24" r="1.4" fill="#d9708c" />
    </g>
  );
}

export function Fish() {
  return (
    <g className="mp-bob">
      <path d="M14 -10 l12 -8 v16z" fill="#f2a541" />
      <ellipse cx="0" cy="-10" rx="16" ry="10" fill="#f6b85c" />
      <path d="M-2 -18 q4 8 0 16" stroke="#fff" strokeWidth="2.5" fill="none" opacity=".8" />
      <circle cx="-8" cy="-12" r="2" fill="#2a2350" />
    </g>
  );
}

export function Bird() {
  return (
    <g className="mp-flap">
      <ellipse cx="0" cy="0" rx="10" ry="7" fill="#6aa8ff" />
      <circle cx="-8" cy="-5" r="5" fill="#7db5ff" />
      <path d="M-13 -5 l-5 1 l5 2z" fill="#f2a541" />
      <circle cx="-9" cy="-6" r="1" fill="#2a2350" />
      <path d="M-2 -3 q6 -12 12 -6 q-6 2 -12 6z" fill="#4f8fe6" />
    </g>
  );
}

export function Butterfly() {
  return (
    <g className="mp-flap">
      <ellipse cx="-6" cy="-4" rx="7" ry="9" fill="#f08aa8" />
      <ellipse cx="6" cy="-4" rx="7" ry="9" fill="#b7a6ff" />
      <ellipse cx="-5" cy="6" rx="4" ry="5" fill="#f6b8c8" />
      <ellipse cx="5" cy="6" rx="4" ry="5" fill="#d3c9ff" />
      <rect x="-1" y="-8" width="2" height="18" rx="1" fill="#2a2350" />
    </g>
  );
}

export function Snail() {
  return (
    <g>
      <path d="M-18 0 h30 q6 0 6 -6 l2 -10" stroke="#c9b28a" strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="-2" cy="-14" r="12" fill="#e9a66b" />
      <path d="M-2 -14 m-6 0 a6 6 0 1 1 6 6 a3 3 0 1 1 -3 -3" stroke="#c77e48" strokeWidth="2" fill="none" />
      <circle cx="20" cy="-17" r="1.5" fill="#2a2350" />
    </g>
  );
}

export function Frog() {
  return (
    <g>
      <ellipse cx="0" cy="-10" rx="16" ry="11" fill="#77c46e" />
      <circle cx="-7" cy="-20" r="6" fill="#77c46e" />
      <circle cx="7" cy="-20" r="6" fill="#77c46e" />
      <circle className="mp-blink-slow" cx="-7" cy="-21" r="2.6" fill="#2a2350" />
      <circle className="mp-blink-slow" cx="7" cy="-21" r="2.6" fill="#2a2350" />
      <path d="M-6 -9 q6 5 12 0" stroke="#2f6b2a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>
  );
}

export const HEROES_ART = { bunny: Bunny, robot: Robot, dragon: Dragon, explorer: Explorer, sprite: Sprite };
export const COMPANIONS_ART = { owl: Owl, cat: Cat, fish: Fish, bird: Bird, butterfly: Butterfly, snail: Snail, frog: Frog };
/** Companions that fly are drawn in the sky. */
export const FLYING = new Set(['bird', 'butterfly']);
