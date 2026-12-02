/* Shared state: catalog data, enquiry list, saved items, recently viewed,
   toasts, modal, drawers and the WhatsApp hand-off. */
import { createContext, useContext, useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { storage, waLink, itemLine, inFrame, external } from './lib.js';
import * as I from './icons.jsx';

const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

export function StoreProvider({ catalog, children }) {
  const { site, cats, products, sizecharts } = catalog;
  const [list, setList] = useState(() => storage.get('list', []));
  const [saved, setSaved] = useState(() => storage.get('saved', []));
  const [recent, setRecent] = useState(() => storage.get('recent', []));
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null);
  const [panel, setPanel] = useState(null);          // 'list' | 'menu' | 'search' | null
  const [query, setQuery] = useState('');
  const [contact, setContact] = useState(() => storage.get('contact', { name: '', org: '', city: '' }));
  const timer = useRef();

  useEffect(() => storage.set('list', list), [list]);
  useEffect(() => storage.set('saved', saved), [saved]);
  useEffect(() => storage.set('recent', recent), [recent]);
  useEffect(() => storage.set('contact', contact), [contact]);

  const byId = useCallback(id => products.find(p => p.id === id), [products]);
  const cat = useCallback(id => cats.find(c => c.id === id), [cats]);
  const wa = useCallback(text => waLink(site.whatsapp, text), [site.whatsapp]);

  const showToast = useCallback((msg, action) => {
    setToast({ msg, action, key: Date.now() });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const addToList = useCallback((id, colour, size, qty = 1) => {
    const p = byId(id); if (!p) return;
    colour = colour || p.colours[0]?.name || 'As discussed';
    size = size || 'Mixed sizes';
    qty = Math.max(1, parseInt(qty, 10) || 1);
    setList(l => {
      const i = l.findIndex(x => x.id === id && x.colour === colour && x.size === size);
      if (i > -1) return l.map((x, j) => (j === i ? { ...x, qty: x.qty + qty } : x));
      return [...l, { id, colour, size, qty }];
    });
    showToast(`Added: ${p.name}`, { label: 'View list', fn: () => setPanel('list') });
  }, [byId, showToast]);

  const removeFromList = useCallback(i => {
    let removed;
    setList(l => { removed = l[i]; return l.filter((_, j) => j !== i); });
    showToast('Removed', { label: 'Undo', fn: () => setList(l => [...l, removed]) });
  }, [showToast]);

  const setQty = useCallback((i, qty) => setList(l => l.map((x, j) => (j === i ? { ...x, qty: Math.max(1, parseInt(qty, 10) || 1) } : x))), []);

  const toggleSave = useCallback(id => {
    setSaved(s => {
      const on = !s.includes(id);
      showToast(on ? 'Saved for later' : 'Removed from saved');
      return on ? [...s, id] : s.filter(x => x !== id);
    });
  }, [showToast]);

  const pushRecent = useCallback(id => setRecent(r => [id, ...r.filter(x => x !== id)].slice(0, 8)), []);

  const listMessage = useCallback(() => {
    let m = `Hello ${site.name}, I would like a quote for:\n\n` + list.map((x, i) => { const p = byId(x.id); return p ? itemLine(p, x, i + 1) : ''; }).filter(Boolean).join('\n');
    const extra = [['Name', contact.name], ['Organisation', contact.org], ['City', contact.city]].filter(x => x[1]?.trim());
    if (extra.length) m += '\n\n' + extra.map(x => `${x[0]}: ${x[1].trim()}`).join('\n');
    return m + '\n\n(Sent from the website)';
  }, [list, contact, byId, site.name]);

  /* Background copy of the enquiry to Netlify Forms (live site only) */
  const logEnquiry = useCallback((type, fields) => {
    if (inFrame || site.logEnquiries === false || location.protocol !== 'https:') return;
    try {
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ 'form-name': 'enquiry', type, ...fields }).toString(),
        keepalive: true
      }).catch(() => {});
    } catch { /* ignore */ }
  }, [site.logEnquiries]);

  /* Open WhatsApp with a message. If a new tab is blocked, show a tap-to-open box. */
  const sendWA = useCallback((msg, title, type = 'Website', fields = {}) => {
    logEnquiry(type, { ...fields, message: msg });
    const url = wa(msg);
    if (!inFrame) { const w = window.open(url, '_blank', 'noopener'); if (w) { showToast('Opening WhatsApp'); return; } }
    setModal(
      <div className="sizechart">
        <h3>{title}</h3>
        <p style={{ color: 'var(--mute)', marginTop: 0 }}>Tap the button to open WhatsApp with your message filled in, then press Send.</p>
        <pre style={{ whiteSpace: 'pre-wrap', background: 'var(--soft)', padding: 14, font: '14px/1.5 var(--sans)', maxHeight: 240, overflow: 'auto' }}>{msg}</pre>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: '1fr 1fr' }}>
          <a className="btn wa" href={url} {...external}><I.WA /> Open WhatsApp</a>
          <button className="btn ghost" onClick={() => navigator.clipboard?.writeText(msg).then(() => showToast('Message copied'), () => showToast('Select the text above and copy it'))}>Copy message</button>
        </div>
        <p className="note" style={{ textAlign: 'left' }}>WhatsApp not opening? Copy the message and send it to {site.phoneDisplay}.</p>
      </div>
    );
  }, [logEnquiry, wa, showToast, site.phoneDisplay]);

  const value = useMemo(() => ({
    site, cats, products, sizecharts, byId, cat, wa,
    list, addToList, removeFromList, setQty, listMessage, contact, setContact,
    saved, toggleSave, recent, pushRecent,
    toast, showToast, setToast, modal, setModal, panel, setPanel, query, setQuery,
    logEnquiry, sendWA
  }), [site, cats, products, sizecharts, byId, cat, wa, list, addToList, removeFromList, setQty, listMessage, contact, saved, toggleSave, recent, pushRecent, toast, showToast, modal, panel, query, logEnquiry, sendWA]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
