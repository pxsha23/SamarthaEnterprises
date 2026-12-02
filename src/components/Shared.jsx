import { useEffect } from 'react';
import { useStore } from '../store.jsx';
import { Link } from '../router.jsx';
import { asset, external } from '../lib.js';
import * as I from '../icons.jsx';

export const PriceText = ({ p }) => (p.price ? <>{p.price} <small>per piece</small></> : 'Ask for price');

export const Swatches = ({ p }) => (
  <span className="sw">{p.colours.slice(0, 4).map(c => <i key={c.name} style={{ background: c.hex }} title={c.name} />)}</span>
);

export function ProductCard({ p }) {
  const { saved, toggleSave, addToList, wa, site, setModal } = useStore();
  const on = saved.includes(p.id);
  return (
    <div className="card">
      <Link className="im" to={`/product/${p.id}`} aria-label={p.name}>
        {p.tag && <span className={'tag' + (p.tag === 'Bestseller' ? ' gold' : '')}>{p.tag}</span>}
        <img src={asset(p.img)} alt={p.name} loading="lazy" style={{ objectPosition: String(p.img).includes('security-night') ? '30% center' : 'center' }} />
      </Link>
      <button className={'heart' + (on ? ' on' : '')} aria-pressed={on} aria-label={`Save ${p.name}`} onClick={() => toggleSave(p.id)}><I.Heart /></button>
      <button className="qv" onClick={() => setModal(<QuickView p={p} />)}>Quick view</button>
      <div className="meta"><span className="fit">{p.fit}</span><Swatches p={p} /></div>
      <h3><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
      <div className="price"><PriceText p={p} /></div>
      <div className="acts">
        <button className="btn ghost" onClick={() => addToList(p.id)}>Add to list</button>
        <a className="btn wa" href={wa(`Hello ${site.name}, I would like a quote for: ${p.name}.`)} {...external}>Enquire</a>
      </div>
    </div>
  );
}

export function QuickView({ p }) {
  const { cat, addToList, setModal } = useStore();
  return (
    <div className="qvbox">
      <img src={asset(p.img)} alt={p.name} />
      <div className="t">
        <div style={{ color: 'var(--mute)', fontSize: 13 }}>{cat(p.cat)?.name} · {p.fit}</div>
        <h3>{p.name}</h3>
        <div style={{ fontSize: 19, marginBottom: 12 }}><PriceText p={p} /></div>
        <p>{p.desc}</p>
        <p style={{ fontSize: 14, color: 'var(--mute)' }}>Fabric: {p.fabric}<br />Sizes: {p.sizes[0]} to {p.sizes[p.sizes.length - 1]}</p>
        <Swatches p={p} />
        <div style={{ display: 'grid', gap: 10, marginTop: 22 }}>
          <button className="btn" onClick={() => addToList(p.id)}>Add to enquiry list</button>
          <Link className="btn ghost" to={`/product/${p.id}`} onClick={() => setModal(null)}>See full details</Link>
        </div>
      </div>
    </div>
  );
}

export function SizeChart({ type }) {
  const { sizecharts } = useStore();
  const c = sizecharts[type] || { head: [], rows: [] };
  return (
    <div className="sizechart">
      <h3>Size chart</h3>
      <p style={{ color: 'var(--mute)', fontSize: 14, marginTop: 0 }}>Measurements in inches. Custom sizes can be made for bulk orders.</p>
      <div style={{ overflowX: 'auto' }}>
        <table className="tb">
          <thead><tr>{c.head.map(h => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{c.rows.map((r, i) => <tr key={i}>{r.map((x, j) => <td key={j}>{x}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p className="note" style={{ textAlign: 'left' }}>Sample chart. Final measurements come from Samartha's patterns.</p>
    </div>
  );
}

export const GALLERY = [['workshop', 'Stitching floor'], ['sewing', 'Stitching detail'], ['fabric-shelf', 'Fabric stock'], ['factory', 'Production line'], ['fabric-rolls', 'Fabric rolls']];
export function Gallery() {
  const { setModal } = useStore();
  return (
    <div className="gal">
      {GALLERY.map(([f, alt]) => (
        <button key={f} aria-label={`Open photo: ${alt}`} onClick={() => setModal(<img data-lightbox="1" src={asset(f)} alt={alt} />)}>
          <img src={asset(f)} alt={alt} />
        </button>
      ))}
    </div>
  );
}

export function PageHead({ title, sub }) {
  return <div className="phead"><div className="wrap"><h1 className="h2">{title}</h1>{sub && <p className="sub">{sub}</p>}</div></div>;
}

export function Crumb({ items }) {
  return (
    <div className="crumb">
      <Link to="/">Home</Link>
      {items.map(([label, to]) => <span key={label}> / {to ? <Link to={to}>{label}</Link> : label}</span>)}
    </div>
  );
}

export function Recent({ skip }) {
  const { recent, byId } = useStore();
  const items = recent.filter(id => id !== skip).map(byId).filter(Boolean).slice(0, 4);
  if (!items.length) return null;
  return (
    <section className="s" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="shead"><div><h2 className="h2">Recently viewed</h2></div></div>
      <div className="grid">{items.map(p => <ProductCard key={p.id} p={p} />)}</div>
    </div></section>
  );
}

/* Sets the browser tab title for a page */
export function useTitle(title) {
  const { site } = useStore();
  useEffect(() => { document.title = title ? `${title} | ${site.name}` : `${site.name} | You design it. We stitch it.`; }, [title, site.name]);
}
