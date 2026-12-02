/* A tiny router (no extra dependency).
   On the live site it uses real URLs like /product/polo.
   Inside a sandboxed preview it falls back to #/product/polo. */
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { inFrame } from './lib.js';

const RouterContext = createContext({ path: '/', navigate: () => {} });

const readPath = () => (inFrame ? (location.hash.slice(1) || '/') : location.pathname) || '/';

export function Router({ children }) {
  const [path, setPath] = useState(readPath);

  useEffect(() => {
    const onChange = () => setPath(readPath());
    window.addEventListener(inFrame ? 'hashchange' : 'popstate', onChange);
    return () => window.removeEventListener(inFrame ? 'hashchange' : 'popstate', onChange);
  }, []);

  const navigate = useCallback(to => {
    if (to === readPath()) { window.scrollTo(0, 0); return; }
    if (inFrame) location.hash = to;
    else { history.pushState(null, '', to); setPath(to); }
    window.scrollTo(0, 0);
  }, []);

  return <RouterContext.Provider value={{ path, navigate }}>{children}</RouterContext.Provider>;
}

export const useRouter = () => useContext(RouterContext);

export function Link({ to, children, onClick, ...rest }) {
  const { navigate } = useRouter();
  const href = inFrame ? '#' + to : to;
  return (
    <a
      href={href}
      onClick={e => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

/* match('/product/:id', '/product/polo') -> { id: 'polo' } or null */
export function match(pattern, path) {
  const a = pattern.split('/').filter(Boolean), b = path.split('/').filter(Boolean);
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}
