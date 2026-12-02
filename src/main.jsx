import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { StoreProvider } from './store.jsx';
import { Router } from './router.jsx';
import { BASE, normaliseCatalog } from './lib.js';
import App from './App.jsx';
import './styles.css';

const root = createRoot(document.getElementById('root'));

/* Products and contact details come from public/content/catalog.json,
   so they can be edited (by hand or in /admin) without touching the code. */
async function start() {
  try {
    const [r, rs] = await Promise.all([
      fetch(BASE + 'content/catalog.json', { cache: 'no-cache' }),
      fetch(BASE + 'content/sizecharts.json', { cache: 'no-cache' })
    ]);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const catalog = normaliseCatalog(await r.json(), rs.ok ? await rs.json() : null);
    root.render(
      <StrictMode>
        <Router>
          <StoreProvider catalog={catalog}>
            <App />
          </StoreProvider>
        </Router>
      </StrictMode>
    );
  } catch (e) {
    root.render(
      <div style={{ maxWidth: 640, margin: '60px auto', padding: '0 20px', font: '16px/1.6 system-ui' }}>
        <h1 style={{ fontSize: 24 }}>The catalog could not load</h1>
        <p>Please refresh the page. If this keeps happening, check that public/content/catalog.json is valid JSON.</p>
        <p style={{ color: '#888' }}>{String(e.message)}</p>
      </div>
    );
  }
}
start();
