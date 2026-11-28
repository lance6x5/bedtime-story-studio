import Icon from './Icon.jsx';

const NAV = [
  ['/', 'Make a story', 'sparkle'],
  ['/library', 'Library', 'book'],
  ['/parent', 'Grown-ups', 'lock'],
];

export default function Header({ route }) {
  const current = (path) => (path === '/' ? route === '/' : route === path || route.startsWith(`${path}/`));
  return (
    <header className="app-header">
      <a className="brand" href="#/" aria-label="Moonpage home">
        <img src={`${import.meta.env.BASE_URL}mark.svg`} alt="" width="40" height="40" />
        <span className="brand-text">
          <span className="brand-name">Moonpage</span>
          <span className="brand-tagline">Gentle stories for sleepy heads</span>
        </span>
      </a>
      <nav aria-label="Main">
        <ul className="nav">
          {NAV.map(([path, label, icon]) => (
            <li key={path}>
              <a href={`#${path}`} aria-current={current(path) ? 'page' : undefined}>
                <Icon name={icon} size={18} /> {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
