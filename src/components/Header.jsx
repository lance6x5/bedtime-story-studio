import Icon from './Icon.jsx';
import { Stars } from './Moon.jsx';

const NAV = [
  ['/', 'Make a story', 'sparkle'],
  ['/library', 'Library', 'book'],
  ['/parent', 'Grown-ups', 'lock'],
];

const HEADER_STARS = [
  [18, 22, 0.9, -8],
  [74, 40, 0.55, 12],
  [128, 16, 0.7, 4],
  [176, 44, 0.45, -14],
];

export default function Header({ route }) {
  const current = (path) => (path === '/' ? route === '/' : route === path || route.startsWith(`${path}/`));
  return (
    <header className="app-header">
      <div className="header-inner">
        <a className="brand" href="#/" aria-label="Moonpage home">
          <img src={`${import.meta.env.BASE_URL}mark.svg`} alt="" width="44" height="44" />
          <span className="brand-text">
            <span className="brand-name">Moonpage</span>
            <span className="brand-tagline">Gentle stories for sleepy heads</span>
          </span>
        </a>
        <Stars points={HEADER_STARS} className="header-stars" />
        <nav aria-label="Main" className="main-nav">
          <ul className="nav">
            {NAV.map(([path, label, icon]) => (
              <li key={path}>
                <a href={`#${path}`} aria-current={current(path) ? 'page' : undefined}>
                  <Icon name={icon} size={18} /> <span>{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
