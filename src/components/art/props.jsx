/**
 * Original SVG props for Moonpage illustrations. Ground props are drawn with
 * their base at (0, 0); sky props are centred on (0, 0).
 */

const P = {
  tree: () => (
    <g className="mp-sway">
      <rect x="-4" y="-34" width="8" height="34" rx="3" fill="#9a6b4f" />
      <circle cx="0" cy="-48" r="20" fill="#5fae6a" />
      <circle cx="-12" cy="-38" r="12" fill="#6cbc76" />
      <circle cx="12" cy="-40" r="13" fill="#4f9d5c" />
    </g>
  ),
  flower: () => (
    <g className="mp-sway">
      <path d="M0 0 v-22" stroke="#4f9d5c" strokeWidth="3" />
      <path d="M0 -10 q8 -6 10 2 q-6 2 -10 -2z" fill="#5fae6a" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-30" rx="4.5" ry="7" fill="#f6a6c1" transform={`rotate(${a} 0 -24)`} />
      ))}
      <circle cx="0" cy="-24" r="4" fill="#f6d36b" />
    </g>
  ),
  mushroom: () => (
    <g>
      <rect x="-5" y="-14" width="10" height="14" rx="4" fill="#f4ecdf" />
      <path d="M-16 -12 q16 -26 32 0z" fill="#e8746f" />
      <circle cx="-6" cy="-18" r="2.5" fill="#fff" />
      <circle cx="5" cy="-20" r="2" fill="#fff" />
    </g>
  ),
  moon: () => (
    <g>
      <circle cx="0" cy="0" r="14" fill="#f6edc8" />
      <circle cx="6" cy="-4" r="12" fill="#cfe8f7" opacity=".9" />
    </g>
  ),
  star: () => (
    <g className="mp-twinkle">
      <path d="M0 -14 L4 -4 L14 -4 L6 2 L9 12 L0 6 L-9 12 L-6 2 L-14 -4 L-4 -4 Z" fill="#f6d36b" />
    </g>
  ),
  book: () => (
    <g>
      <path d="M-18 0 l18 -5 l18 5 v-20 l-18 -5 l-18 5z" fill="#fff8ec" stroke="#b9a37f" strokeWidth="1.5" />
      <path d="M0 -5 v-20" stroke="#b9a37f" strokeWidth="1.5" />
      <path d="M-14 -16 l10 -3 M-14 -11 l10 -3 M4 -19 l10 3 M4 -14 l10 3" stroke="#c7b6e8" strokeWidth="1.5" />
      <path d="M-18 0 l18 -5 l18 5 v3 l-18 -5 l-18 5z" fill="#7c6fd6" />
    </g>
  ),
  lantern: () => (
    <g>
      <circle className="mp-glow" cx="0" cy="-16" r="18" fill="#ffd77a" opacity=".35" />
      <rect x="-8" y="-26" width="16" height="22" rx="4" fill="#ffe7a8" stroke="#a9773c" strokeWidth="2" />
      <path d="M-6 -30 h12 l-2 -4 h-8z M-8 -4 h16 v4 h-16z" fill="#a9773c" />
      <path d="M-4 -34 q4 -6 8 0" stroke="#a9773c" strokeWidth="2" fill="none" />
      <path d="M0 -20 q3 4 0 8 q-3 -4 0 -8" fill="#f2a541" />
    </g>
  ),
  boat: () => (
    <g className="mp-bob">
      <path d="M-26 -8 h52 l-10 12 h-32z" fill="#e8746f" />
      <path d="M0 -8 v-38" stroke="#9a6b4f" strokeWidth="3" />
      <path d="M2 -44 l22 30 h-22z" fill="#fff8ec" />
    </g>
  ),
  shell: () => (
    <g>
      <path d="M-12 0 q12 -24 24 0z" fill="#f6c3b0" />
      <path d="M0 0 v-12 M-6 0 l3 -10 M6 0 l-3 -10" stroke="#e39b85" strokeWidth="1.5" />
    </g>
  ),
  rocket: () => (
    <g className="mp-bob">
      <path d="M0 -50 q14 14 10 40 h-20 q-4 -26 10 -40z" fill="#f3f4fb" stroke="#c9cde6" strokeWidth="1.5" />
      <circle cx="0" cy="-30" r="5" fill="#6aa8ff" stroke="#c9cde6" strokeWidth="1.5" />
      <path d="M-10 -16 l-8 12 h8z M10 -16 l8 12 h-8z" fill="#e8746f" />
      <path className="mp-glow" d="M-5 -10 q5 14 10 0z" fill="#f6b85c" />
    </g>
  ),
  planet: () => (
    <g>
      <circle cx="0" cy="0" r="16" fill="#b7a6ff" />
      <path d="M-10 -6 q10 4 20 -2 M-12 4 q12 4 22 0" stroke="#9a86f0" strokeWidth="3" fill="none" />
      <ellipse cx="0" cy="0" rx="28" ry="7" fill="none" stroke="#f6d36b" strokeWidth="2.5" transform="rotate(-15)" />
    </g>
  ),
  crown: () => (
    <g>
      <path d="M-14 0 v-16 l7 7 l7 -11 l7 11 l7 -7 v16z" fill="#f6d36b" stroke="#d9a93a" strokeWidth="1.5" />
      <circle cx="0" cy="-6" r="2.5" fill="#f08aa8" />
    </g>
  ),
  kite: () => (
    <g className="mp-sway-sky">
      <path d="M0 -18 l14 16 l-14 20 l-14 -20z" fill="#f08aa8" />
      <path d="M0 -18 v38 M-14 -2 h28" stroke="#fff" strokeWidth="1.5" />
      <path d="M0 20 q-8 12 4 22 q10 10 -2 24" stroke="#7c6fd6" strokeWidth="1.5" fill="none" />
    </g>
  ),
  ball: () => (
    <g>
      <circle cx="0" cy="-10" r="10" fill="#6aa8ff" />
      <path d="M-10 -10 h20 M0 -20 q-6 10 0 20" stroke="#fff" strokeWidth="2" fill="none" />
    </g>
  ),
  teddy: () => (
    <g>
      <circle cx="-9" cy="-30" r="5" fill="#b98560" />
      <circle cx="9" cy="-30" r="5" fill="#b98560" />
      <ellipse cx="0" cy="-10" rx="12" ry="11" fill="#c99670" />
      <circle cx="0" cy="-26" r="10" fill="#c99670" />
      <ellipse cx="0" cy="-23" rx="4" ry="3" fill="#ead2b8" />
      <circle cx="-4" cy="-28" r="1.5" fill="#2a2350" />
      <circle cx="4" cy="-28" r="1.5" fill="#2a2350" />
    </g>
  ),
  blanket: () => (
    <g>
      <path d="M-26 0 q0 -14 6 -16 h40 q6 2 6 16z" fill="#9fd3c7" />
      <path d="M-20 -16 v16 M-6 -16 v16 M8 -16 v16 M20 -16 v16" stroke="#fff" strokeWidth="1.5" opacity=".7" />
      <path d="M-26 -6 h52" stroke="#f6d36b" strokeWidth="2" />
    </g>
  ),
  cake: () => (
    <g>
      <rect x="-14" y="-16" width="28" height="16" rx="3" fill="#f6c3d2" />
      <path d="M-14 -12 q4 4 7 0 q4 4 7 0 q4 4 7 0 q4 4 7 0" stroke="#fff" strokeWidth="2" fill="none" />
      <rect x="-1.5" y="-26" width="3" height="10" fill="#b7a6ff" />
      <path className="mp-glow" d="M0 -32 q3 3 0 6 q-3 -3 0 -6" fill="#f2a541" />
    </g>
  ),
  gift: () => (
    <g>
      <rect x="-12" y="-20" width="24" height="20" rx="2" fill="#7c6fd6" />
      <rect x="-2" y="-20" width="4" height="20" fill="#f6d36b" />
      <path d="M0 -20 q-10 -8 -8 -2 q2 3 8 2 q6 1 8 -2 q2 -6 -8 2" fill="#f6d36b" />
    </g>
  ),
  tent: () => (
    <g>
      <path d="M-30 0 l30 -40 l30 40z" fill="#f2a35e" />
      <path d="M0 -40 l-9 40 h18z" fill="#c96f3a" />
    </g>
  ),
  map: () => (
    <g>
      <path d="M-16 0 v-22 l10 -3 l12 3 l10 -3 v22 l-10 3 l-12 -3z" fill="#fff1d0" stroke="#c9a96b" strokeWidth="1.5" />
      <path d="M-10 -8 q6 -10 12 -2 q4 4 8 -4" stroke="#e8746f" strokeWidth="1.5" strokeDasharray="2 2" fill="none" />
      <path d="M8 -14 l3 3 m0 -3 l-3 3" stroke="#e8746f" strokeWidth="1.5" />
    </g>
  ),
  cocoa: () => (
    <g>
      <path className="mp-steam" d="M-3 -24 q-4 -6 0 -10 q4 -4 0 -10 M4 -24 q-4 -6 0 -10" stroke="#fff" strokeWidth="2" fill="none" opacity=".8" />
      <rect x="-9" y="-20" width="18" height="20" rx="4" fill="#f08aa8" />
      <path d="M9 -15 q8 0 8 6 q0 6 -8 5" stroke="#f08aa8" strokeWidth="3" fill="none" />
      <ellipse cx="0" cy="-19" rx="7" ry="2" fill="#8a5a3c" />
    </g>
  ),
  bed: () => (
    <g>
      <rect x="-34" y="-30" width="6" height="30" rx="2" fill="#9a6b4f" />
      <rect x="28" y="-20" width="6" height="20" rx="2" fill="#9a6b4f" />
      <rect x="-30" y="-16" width="62" height="10" rx="3" fill="#b7a6ff" />
      <ellipse cx="-18" cy="-20" rx="10" ry="5" fill="#fff" />
      <path d="M-8 -16 q20 -10 40 0z" fill="#9fd3c7" />
    </g>
  ),
  swing: () => (
    <g>
      <path d="M-22 0 l6 -56 h32 l6 56" stroke="#9a6b4f" strokeWidth="4" fill="none" />
      <g className="mp-sway">
        <path d="M-6 -56 v38 M8 -56 v38" stroke="#7a5640" strokeWidth="1.5" />
        <rect x="-9" y="-19" width="20" height="4" rx="2" fill="#e8746f" />
      </g>
    </g>
  ),
  bridge: () => (
    <g>
      <path d="M-40 0 q40 -30 80 0" stroke="#b98560" strokeWidth="8" fill="none" />
      <path d="M-30 -8 v-12 M-10 -18 v-12 M10 -18 v-12 M30 -8 v-12" stroke="#9a6b4f" strokeWidth="3" />
      <path d="M-30 -20 q30 -24 60 0" stroke="#9a6b4f" strokeWidth="2" fill="none" />
    </g>
  ),
};

/** Props drawn up in the sky rather than on the ground. */
export const SKY_PROPS = new Set(['moon', 'star', 'planet', 'kite']);

export function Prop({ name }) {
  const C = P[name];
  return C ? <C /> : null;
}
