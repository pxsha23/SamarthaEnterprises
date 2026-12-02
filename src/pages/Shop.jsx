import { useMemo, useState, useEffect } from 'react';
import { useStore } from '../store.jsx';
import { Link } from '../router.jsx';
import { ProductCard, PageHead, Crumb, useTitle } from '../components/Shared.jsx';

const FABRICS = ['cotton', 'poly', 'polyester', 'spun matty', 'twill'];

export default function Shop({ catId }) {
  const { cats, products, cat, query, setQuery } = useStore();
  const c = catId ? cat(catId) : null;
  const [f, setF] = useState({ cats: [], fabrics: [], colours: [] });
  const [sort, setSort] = useState('popular');
  const [showFilters, setShowFilters] = useState(false);
  useTitle(c ? c.name : 'Shop');
  useEffect(() => { setF({ cats: [], fabrics: [], colours: [] }); }, [catId, query]);

  const base = catId ? products.filter(p => p.cat === catId) : products;
  const colours = useMemo(() => [...new Set(base.flatMap(p => p.colours.map(x => x.name)))].slice(0, 12), [base]);

  let items = base.filter(p =>
    (!f.cats.length || catId || f.cats.includes(p.cat)) &&
    (!f.fabrics.length || f.fabrics.some(x => p.fabric.toLowerCase().includes(x))) &&
    (!f.colours.length || p.colours.some(x => f.colours.includes(x.name))) &&
    (catId || !query || `${p.name} ${p.fabric} ${p.desc} ${cat(p.cat)?.name}`.toLowerCase().includes(query.toLowerCase())));
  items = [...items].sort(sort === 'az' ? (a, b) => a.name.localeCompare(b.name) : sort === 'new' ? (a, b) => (b.tag === 'New') - (a.tag === 'New') : (a, b) => b.popular - a.popular);

  const toggle = (group, v) => setF(s => ({ ...s, [group]: s[group].includes(v) ? s[group].filter(x => x !== v) : [...s[group], v] }));
  const clear = () => { setF({ cats: [], fabrics: [], colours: [] }); setQuery(''); };
  const ck = (group, value, label, n) => (
    <label className="ck" key={group + value}><input type="checkbox" checked={f[group].includes(value)} onChange={() => toggle(group, value)} />{label}{n != null && <span className="count">{n}</span>}</label>
  );
  const chips = [...f.cats.map(v => ['cats', v, cat(v)?.name]), ...f.fabrics.map(v => ['fabrics', v, v]), ...f.colours.map(v => ['colours', v, v])];
  const title = c ? c.name : query ? `Results for “${query}”` : 'All products';

  return (
    <>
      <PageHead title={title} sub={c ? c.blurb : 'Garments made to your order. Add items to your list and send it to us on WhatsApp.'} />
      <div className="wrap">
        <Crumb items={c ? [['Shop', '/shop'], [c.name]] : [['Shop']]} />
        <div className="shop">
          <aside className={'filters' + (showFilters ? ' open' : '')} aria-label="Filters">
            <div className="grp"><h4>Category</h4>
              {c
                ? cats.map(x => <Link key={x.id} to={`/shop/${x.id}`} className="ck" style={{ textDecoration: 'none', fontWeight: x.id === catId ? 500 : 400 }}>{x.name}<span className="count">{products.filter(p => p.cat === x.id).length}</span></Link>)
                : cats.map(x => ck('cats', x.id, x.name, products.filter(p => p.cat === x.id).length))}
            </div>
            <div className="grp"><h4>Fabric</h4>{FABRICS.map(x => ck('fabrics', x, x[0].toUpperCase() + x.slice(1)))}</div>
            <div className="grp"><h4>Colour</h4>{colours.map(x => ck('colours', x, x))}</div>
            <div className="grp"><button className="link" onClick={clear}>Clear all filters</button></div>
          </aside>
          <div>
            <div className="toolbar">
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <button className="btn ghost ftoggle" style={{ minHeight: 40 }} onClick={() => setShowFilters(v => !v)}>Filters</button>
                <span className="n">{items.length} product{items.length === 1 ? '' : 's'}</span>
                <div className="chips">
                  {chips.map(([g, v, label]) => <button key={g + v} onClick={() => toggle(g, v)}>{label} ✕</button>)}
                  {query && !catId && <button onClick={() => setQuery('')}>“{query}” ✕</button>}
                </div>
              </div>
              <label><span className="sr">Sort by</span>
                <select value={sort} onChange={e => setSort(e.target.value)}>
                  <option value="popular">Sort: Most requested</option>
                  <option value="new">Sort: New arrivals</option>
                  <option value="az">Sort: Name A to Z</option>
                </select>
              </label>
            </div>
            {items.length
              ? <div className="grid">{items.map(p => <ProductCard key={p.id} p={p} />)}</div>
              : <div className="empty"><p>No products match these filters.</p><p>Clear a filter, or ask us on WhatsApp: we make custom garments too.</p><button className="btn ghost" onClick={clear}>Clear all filters</button></div>}
          </div>
        </div>
      </div>
    </>
  );
}
