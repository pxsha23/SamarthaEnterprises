/* Small helpers shared across the site */

/* True when the site runs inside a sandboxed preview frame (e.g. an embedded preview).
   There, new tabs and history URLs are blocked, so links and routing adapt. */
export const inFrame = (() => { try { return window.top !== window.self; } catch { return true; } })();

/* Public site root. import.meta.env.BASE_URL is "/" in development and
   follows vite.config.js for deployments under a subpath. */
export const BASE = import.meta.env.BASE_URL;

/* Photo path: accepts "/assets/img/x.jpg", "assets/img/x.jpg" or just "x" */
export function asset(p) {
  p = String(p || '');
  if (/^https?:/.test(p)) return p;
  if (!p.includes('/')) p = `assets/img/${p}.jpg`;
  return BASE + p.replace(/^\//, '');
}

export const waLink = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

/* Props for links that leave the site */
export const external = inFrame ? {} : { target: '_blank', rel: 'noopener' };

export const storage = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem('se-' + key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('se-' + key, JSON.stringify(value)); } catch { /* storage unavailable */ } }
};

export const itemLine = (p, o, i) => `${i}. ${p.name} | Colour: ${o.colour} | Size: ${o.size} | Qty: ${o.qty}`;

export const sizeType = p => (p.cat === 'kids' || p.cat === 'school' ? 'kids' : 'adult');

/* Turn raw catalog.json into what the components use */
export function normaliseCatalog(d, sizecharts) {
  return {
    site: d.site,
    cats: d.categories,
    products: d.products
      .filter(p => p.hidden !== true)
      .map(p => ({
        ...p,
        price: p.price || null,
        tag: p.tag || '',
        popular: +p.popular || 0,
        colours: (p.colours || []).map(c => (Array.isArray(c) ? { name: c[0], hex: c[1] } : { name: c.name, hex: c.hex || '#cccccc' })),
        sizes: (p.sizes || []).map(String)
      })),
    sizecharts: sizecharts || { adult: { head: [], rows: [] }, kids: { head: [], rows: [] } }
  };
}
