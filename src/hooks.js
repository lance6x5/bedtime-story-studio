import { useEffect, useState } from 'react';

/** Current hash route, e.g. "#/library" -> "/library". */
export function useHashRoute() {
  const read = () => (typeof location !== 'undefined' ? location.hash.replace(/^#/, '') || '/' : '/');
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onHash = () => {
      setRoute(read());
      window.scrollTo?.(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return route;
}

export function navigate(path) {
  if (location.hash !== `#${path}`) location.hash = path;
}
