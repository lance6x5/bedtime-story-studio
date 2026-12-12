import { useId } from 'react';
import { composeScene } from '../../lib/scenes.js';
import { HEROES_ART, COMPANIONS_ART, FLYING, Friend } from './characters.jsx';
import { Prop, SKY_PROPS } from './props.jsx';

/**
 * A page illustration composed from the story's scene tags: sky (time of
 * day), background (setting), weather, props and characters. Everything is
 * original SVG, softened with a watercolour filter (wobbly edges and paper
 * grain). Stars and lights glow once when a page opens; trees sway and
 * clouds drift slowly. All motion stops with prefers-reduced-motion or `still`.
 */
const SKIES = {
  day: ['#9fd3ee', '#e8f4fa'],
  sunset: ['#6f93bf', '#f7cfa6'],
  night: ['#0e1b33', '#2a4a78'],
};

const STAR_POS = [
  [30, 22], [72, 48], [110, 18], [150, 40], [196, 16], [236, 46], [268, 22], [300, 60], [352, 28], [384, 54],
  [54, 84], [128, 76], [214, 82], [376, 96], [18, 110], [250, 100],
];

function Stars({ count = 16 }) {
  return (
    <g>
      {STAR_POS.slice(0, count).map(([x, y], i) => (
        <circle
          key={i}
          className="mp-twinkle"
          style={{ animationDelay: `${(i % 5) * 0.25}s` }}
          cx={x}
          cy={y}
          r={i % 3 === 0 ? 2 : 1.3}
          fill="#fff3cf"
        />
      ))}
    </g>
  );
}

function Cloud({ x, y, s = 1, opacity = 0.95, delay = 0 }) {
  return (
    <g className="mp-drift" style={{ animationDelay: `${delay}s` }}>
      <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
        <ellipse cx="0" cy="0" rx="26" ry="12" fill="#ffffff" />
        <circle cx="-10" cy="-8" r="12" fill="#ffffff" />
        <circle cx="10" cy="-10" r="14" fill="#ffffff" />
      </g>
    </g>
  );
}

function Sky({ time, moon, uid }) {
  const [top, bottom] = SKIES[time];
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id={`${uid}-glow`}>
          <stop offset="0" stopColor="#fff6c8" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff6c8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${uid}-sky)`} />
      {time === 'day' && (
        <g>
          <circle cx="335" cy="48" r="40" fill={`url(#${uid}-glow)`} />
          <circle cx="335" cy="48" r="20" fill="#ffe27a" />
        </g>
      )}
      {time === 'sunset' && (
        <g>
          <circle cx="300" cy="150" r="60" fill="#ffd9a0" opacity=".5" />
          <circle cx="300" cy="150" r="28" fill="#ffb36b" />
        </g>
      )}
      {moon && time !== 'day' && (
        <g>
          <mask id={`${uid}-cres`}>
            <rect width="400" height="260" fill="#fff" />
            <circle cx="339" cy="45" r="16" fill="#000" />
          </mask>
          <circle cx="330" cy="52" r="34" fill={`url(#${uid}-glow)`} opacity=".5" mask={`url(#${uid}-cres)`} />
          <circle cx="330" cy="52" r="18" fill="#fff3c4" mask={`url(#${uid}-cres)`} />
        </g>
      )}
    </g>
  );
}

function Forest({ night }) {
  const back = night ? '#2f5a58' : '#7cb97a';
  return (
    <g>
      <path d="M0 160 q60 -40 120 -10 q60 -40 140 0 q70 -36 140 4 v106 h-400z" fill={back} />
      {[40, 110, 300, 360].map((x, i) => (
        <g key={x} transform={`translate(${x} ${168 - (i % 2) * 6})`} opacity=".85">
          <path d="M0 -60 l18 40 h-10 l14 26 h-44 l14 -26 h-10z" fill={night ? '#24504a' : '#4e9a63'} />
        </g>
      ))}
      <rect y="196" width="400" height="64" fill={night ? '#3e6e55' : '#8fcf7f'} />
      <g transform="translate(18 210)" className="mp-sway">
        <rect x="-5" y="-60" width="10" height="60" fill="#8b5e43" />
        <circle cx="0" cy="-74" r="30" fill={night ? '#2f6a4d' : '#5fae6a'} />
        <circle cx="16" cy="-60" r="18" fill={night ? '#2a5e45' : '#4f9d5c'} />
      </g>
      <g transform="translate(386 214)" className="mp-sway mp-sway-b">
        <rect x="-5" y="-56" width="10" height="56" fill="#8b5e43" />
        <circle cx="0" cy="-70" r="28" fill={night ? '#2f6a4d' : '#6cbc76'} />
        <circle cx="-14" cy="-58" r="16" fill={night ? '#2a5e45' : '#4f9d5c'} />
      </g>
      <path d="M150 260 q30 -40 60 -64 h20 q-10 30 10 64z" fill={night ? '#5a6d5a' : '#d9c8a0'} opacity=".7" />
    </g>
  );
}

function Ocean({ night }) {
  return (
    <g>
      <path d="M40 150 q30 -26 60 0z" fill={night ? '#2f4f5e' : '#7fbf8a'} />
      <rect y="148" width="400" height="60" fill={night ? '#22426b' : '#4aa3c9'} />
      <g className="mp-wave">
        <path d="M-20 160 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#ffffff" strokeOpacity=".5" strokeWidth="2" fill="none" />
        <path d="M-40 178 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#ffffff" strokeOpacity=".35" strokeWidth="2" fill="none" />
      </g>
      <path d="M0 204 q100 -14 200 -4 q100 8 200 -2 v62 h-400z" fill={night ? '#8a7f6a' : '#f1d7a1'} />
      <path d="M0 204 q100 -14 200 -4 q100 8 200 -2" stroke="#ffffff" strokeOpacity=".7" strokeWidth="3" fill="none" />
    </g>
  );
}

function SpaceStation({ uid }) {
  return (
    <g>
      <g opacity=".9">
        <circle cx="70" cy="70" r="30" fill="#3f7fb5" />
        <path d="M46 60 q24 10 48 0 M44 78 q26 8 52 0" stroke="#6aa0d4" strokeWidth="4" fill="none" />
        <ellipse cx="70" cy="70" rx="48" ry="10" fill="none" stroke="#f6d36b" strokeWidth="3" transform="rotate(-12 70 70)" />
      </g>
      <g opacity=".7">
        <circle cx="250" cy="70" r="26" fill="none" stroke="#9aa3d6" strokeWidth="5" />
        <path d="M224 70 h52 M250 44 v52" stroke="#9aa3d6" strokeWidth="2" />
        <circle cx="250" cy="70" r="7" fill="#c9cde6" />
      </g>
      <defs>
        <linearGradient id={`${uid}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6c7299" />
          <stop offset="1" stopColor="#474c72" />
        </linearGradient>
      </defs>
      <path d="M0 0 h400 v260 h-400z M200 130 m-190 0 a190 120 0 1 0 380 0 a190 120 0 1 0 -380 0z" fill="#1f3152" fillRule="evenodd" opacity=".9" />
      <rect y="198" width="400" height="62" fill={`url(#${uid}-floor)`} />
      <path d="M0 214 h400 M80 198 v62 M200 198 v62 M320 198 v62" stroke="#8b91bb" strokeWidth="1.5" opacity=".6" />
      <circle className="mp-blink-slow" cx="28" cy="190" r="4" fill="#9ff3ff" />
      <circle className="mp-blink-slow" cx="372" cy="190" r="4" fill="#f6d36b" style={{ animationDelay: '1.2s' }} />
    </g>
  );
}

function Castle({ night }) {
  const stone = night ? '#8592ad' : '#e3dcef';
  const dark = night ? '#66789a' : '#c3cbe0';
  return (
    <g>
      <path d="M0 190 q100 -50 200 -30 q110 -40 200 6 v94 h-400z" fill={night ? '#3e6e55' : '#8fcf7f'} />
      <g transform="translate(250 92)">
        <rect x="0" y="40" width="110" height="64" fill={stone} />
        <rect x="-14" y="10" width="30" height="94" fill={dark} />
        <rect x="94" y="10" width="30" height="94" fill={dark} />
        <path d="M-18 12 l19 -28 l19 28z M90 12 l19 -28 l19 28z" fill="#4f86c6" />
        <g className="mp-sway">
          <path d="M1 -16 v-14 l14 5 l-14 5" fill="#f08aa8" stroke="#7a5640" strokeWidth="1" />
        </g>
        <path d="M0 40 h10 v-8 h12 v8 h12 v-8 h12 v8 h12 v-8 h12 v8 h12 v-8 h12 v8 h16" fill="none" stroke={dark} strokeWidth="6" />
        <path d="M42 104 v-26 a13 13 0 0 1 26 0 v26z" fill="#7a5640" />
        <rect x="-6" y="36" width="12" height="16" rx="6" fill={night ? '#ffd77a' : '#7b8bd6'} />
        <rect x="102" y="36" width="12" height="16" rx="6" fill={night ? '#ffd77a' : '#7b8bd6'} />
      </g>
      <rect y="214" width="400" height="46" fill={night ? '#3a6650' : '#86c777'} />
      <path d="M290 196 q-40 30 -120 64 h60 q40 -30 80 -64z" fill={night ? '#5a6d5a' : '#e6d7b0'} opacity=".8" />
    </g>
  );
}

function Backyard({ night }) {
  return (
    <g>
      <rect y="150" width="400" height="110" fill={night ? '#3e6e55' : '#8fcf7f'} />
      <g>
        <rect x="-10" y="80" width="90" height="120" fill={night ? '#6f7f9a' : '#f2d1b3'} />
        <path d="M-20 84 l60 -46 l60 46z" fill="#c96f5a" />
        <rect x="16" y="110" width="34" height="30" rx="3" fill={night ? '#ffd77a' : '#9fd3f2'} stroke="#fff" strokeWidth="3" />
        <path d="M33 110 v30 M16 125 h34" stroke="#fff" strokeWidth="2" />
      </g>
      <g fill={night ? '#a38870' : '#e2b07d'}>
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={`M${86 + i * 20} 196 v-40 l7 -7 l7 7 v40z`} />
        ))}
        <rect x="80" y="166" width="320" height="6" />
        <rect x="80" y="184" width="320" height="6" />
      </g>
      <rect y="200" width="400" height="60" fill={night ? '#3a6650' : '#86c777'} />
      <g transform="translate(360 214)" className="mp-sway">
        <rect x="-6" y="-80" width="12" height="80" fill="#8b5e43" />
        <circle cx="0" cy="-96" r="30" fill={night ? '#2f6a4d' : '#5fae6a'} />
        <circle cx="-18" cy="-80" r="18" fill={night ? '#2a5e45' : '#4f9d5c'} />
      </g>
    </g>
  );
}

const BACKGROUNDS = {
  forest: Forest,
  ocean: Ocean,
  'space-station': SpaceStation,
  castle: Castle,
  backyard: Backyard,
};

function Weather({ kinds, uid }) {
  return (
    <g pointerEvents="none">
      {kinds.includes('rainbow') && (
        <g opacity=".75">
          {['#f28b82', '#fbbc72', '#fde68a', '#a7e3a1', '#8ec5ff'].map((c, i) => (
            <path key={c} d={`M${40 + i * 7} 200 a${160 - i * 7} ${130 - i * 7} 0 0 1 ${320 - i * 14} 0`} stroke={c} strokeWidth="7" fill="none" />
          ))}
        </g>
      )}
      {kinds.includes('clouds') && (
        <g>
          <Cloud x={80} y={50} s={1.1} />
          <Cloud x={230} y={34} s={0.8} delay={-8} />
        </g>
      )}
      {kinds.includes('rain') && (
        <g className="mp-fall" stroke="#dff3ff" strokeWidth="2" strokeLinecap="round" opacity=".8">
          <Cloud x={120} y={36} s={1.2} opacity={0.9} />
          <Cloud x={280} y={30} s={1} opacity={0.9} />
          {Array.from({ length: 22 }, (_, i) => (
            <path key={i} d={`M${(i * 37) % 400} ${(i * 53) % 200} l-3 10`} />
          ))}
        </g>
      )}
      {kinds.includes('snow') && (
        <g className="mp-fall mp-fall-slow" fill="#ffffff">
          {Array.from({ length: 26 }, (_, i) => (
            <circle key={i} cx={(i * 41) % 400} cy={(i * 29) % 220} r={i % 3 ? 2 : 3} />
          ))}
        </g>
      )}
      {kinds.includes('fireflies') && (
        <g>
          <defs>
            <radialGradient id={`${uid}-ff`}>
              <stop offset="0" stopColor="#fff6a8" />
              <stop offset="1" stopColor="#fff6a8" stopOpacity="0" />
            </radialGradient>
          </defs>
          {[[60, 150], [110, 120], [180, 170], [260, 130], [320, 160], [350, 110], [220, 100]].map(([x, y], i) => (
            <circle key={i} className="mp-glow" style={{ animationDelay: `${i * 0.5}s` }} cx={x} cy={y} r="7" fill={`url(#${uid}-ff)`} />
          ))}
        </g>
      )}
    </g>
  );
}

const GROUND_SLOTS = [
  [70, 222],
  [318, 226],
  [235, 238],
];
const SKY_SLOTS = [
  [190, 50],
  [110, 40],
  [270, 60],
];

/**
 * @param {{ tags: string[], setting?: string, hero?: string ('none' = no hero), showFriend?: boolean, still?: boolean, title?: string, decorative?: boolean }} props
 */
export default function Scene({ tags = [], setting, hero, showFriend = false, still = false, title = '', className = '', decorative = false }) {
  const uid = `mp${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const plan = composeScene(tags, { setting, hero, showFriend });
  const night = plan.time === 'night';
  const Bg = BACKGROUNDS[plan.background];
  const Hero = HEROES_ART[plan.hero];
  const sky = plan.props.filter((p) => SKY_PROPS.has(p));
  const ground = plan.props.filter((p) => !SKY_PROPS.has(p));
  const flyers = plan.companions.filter((c) => FLYING.has(c));
  const walkers = plan.companions.filter((c) => !FLYING.has(c));
  const describe = title || `Picture: ${[plan.hero === 'sprite' ? 'a star friend' : plan.hero, plan.friend ? 'and a friend' : '', 'in the', plan.background.replace('-', ' '), plan.time === 'day' ? 'by day' : `at ${plan.time}`].filter(Boolean).join(' ')}`;
  const skyItems = [...sky.map((p) => ({ kind: 'prop', name: p })), ...flyers.map((c) => ({ kind: 'char', name: c }))].slice(0, 3);

  return (
    <svg
      className={`scene${still ? ' scene-still' : ''}${className ? ` ${className}` : ''}`}
      viewBox="0 0 400 260"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : describe}
      aria-hidden={decorative || undefined}
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <filter id={`${uid}-wc`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={`${uid}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 0.9 -0.32" />
        </filter>
      </defs>
      {/* Slightly oversized so the wobbly watercolour edges fall outside the frame. */}
      <g filter={`url(#${uid}-wc)`} transform="translate(-6 -5) scale(1.03 1.04)">
        <Sky time={plan.time} moon={plan.moon && plan.background !== 'space-station'} uid={uid} />
        {plan.weather.includes('stars') && <Stars count={plan.background === 'space-station' ? 16 : 12} />}
        <Bg night={night} uid={uid} />
      </g>
      {skyItems.map((it, i) => {
        const [x, y] = SKY_SLOTS[i];
        const C = it.kind === 'char' ? COMPANIONS_ART[it.name] : null;
        return (
          <g key={`${it.name}-${i}`} transform={`translate(${x} ${y})`}>
            {C ? <C /> : <Prop name={it.name} />}
          </g>
        );
      })}
      <Weather kinds={plan.weather} uid={uid} />
      {night && <rect width="400" height="260" fill="#0a1426" opacity=".16" pointerEvents="none" />}
      {ground.map((p, i) => {
        const [x, y] = GROUND_SLOTS[i];
        return (
          <g key={`${p}-${i}`} transform={`translate(${x} ${y}) scale(1.1)`}>
            <Prop name={p} />
          </g>
        );
      })}
      {walkers.map((c, i) => {
        const C = COMPANIONS_ART[c];
        const x = i === 0 ? 120 : 290;
        return (
          <g key={c} transform={`translate(${x} ${c === 'fish' && plan.background === 'ocean' ? 180 : 232})`}>
            <C />
          </g>
        );
      })}
      {hero !== 'none' && (
        <g transform={`translate(${plan.friend ? 172 : 200} 236) scale(1.25)`}>
          <Hero />
        </g>
      )}
      {plan.friend && (
        <g transform="translate(244 238) scale(1.15)">
          <Friend />
        </g>
      )}
      <rect width="400" height="260" filter={`url(#${uid}-grain)`} opacity=".55" pointerEvents="none" className="scene-grain" />
    </svg>
  );
}
