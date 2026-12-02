import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store.jsx';
import { Link, useRouter } from '../router.jsx';
import { asset, external } from '../lib.js';
import * as I from '../icons.jsx';

/* Rotating bar at the very top */
export function Announce() {
  const { site } = useStore();
  const msgs = [
    <>Any garment, made to your order: uniforms, shirts, T-shirts, kids wear</>,
    <>Enquire on WhatsApp: <a href={`https://wa.me/${site.whatsapp}`} {...external}>{site.phoneDisplay}</a></>,
    <>Bulk orders for schools, offices and hospitals. <Link to="/bulk-order">Start here</Link></>
  ];
  const [i, setI] = useState(0);
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => {
      setMoving(true);
      setTimeout(() => { setI(x => (x + 1) % msgs.length); setMoving(false); }, 450);
    }, 4500);
    return () => clearInterval(t);
  }, [msgs.length]);
  return (
    <div className="announce" aria-live="polite">
      <div style={{ transform: moving ? 'translateY(-100%)' : 'none', transition: moving ? '' : 'none' }}>{msgs[i]}</div>
    </div>
  );
}

const NAV_MAIN = cats => [['/', 'Home'], ...cats.slice(0, 6).map(c => [`/shop/${c.id}`, c.name, c.id]), ['/our-work', 'Our work'], ['/contact', 'Contact']];

export function Header() {
  const { cats, products, list, saved, setPanel } = useStore();
  const { path } = useRouter();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 10);
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  const activeCat = path.startsWith('/shop/') ? path.split('/')[2] : path.startsWith('/product/') ? products.find(p => p.id === path.split('/')[2])?.cat : null;

  return (
    <header className={'site' + (scrolled ? ' scrolled' : '')}>
      <div className="wrap">
        <div className="bar">
          <div className="left">
            <button className="ib menu-btn" aria-label="Open menu" onClick={() => setPanel('menu')}><I.Menu /></button>
            <button className="ib" aria-label="Search" onClick={() => setPanel('search')}><I.Search /><span className="lbl">SEARCH</span></button>
          </div>
          <Link className="brand" to="/" aria-label="Samartha Enterprises home"><b>SAMARTHA</b><small>ENTERPRISES</small></Link>
          <div className="icons">
            <Link className="ib" to="/bulk-order" aria-label="Bulk order"><I.Box /><span className="lbl">BULK ORDER</span></Link>
            <Link className="ib" to="/saved" aria-label="Saved items"><I.Heart /><span className="lbl">SAVED</span>{saved.length > 0 && <span className="badge">{saved.length}</span>}</Link>
            <button className="ib" aria-label="Open enquiry list" onClick={() => setPanel('list')}><I.Bag /><span className="lbl">ENQUIRY</span>{list.length > 0 && <span className="badge">{list.length}</span>}</button>
          </div>
        </div>
        <nav className="main" aria-label="Main">
          {NAV_MAIN(cats).map(([to, label, catId]) => {
            const on = catId ? activeCat === catId : path === to;
            if (!catId) return <div className="item" key={to}><Link to={to} className={on ? 'on' : ''}>{label}</Link></div>;
            const ps = products.filter(p => p.cat === catId);
            return (
              <div className="item" key={to}>
                <Link to={to} className={on ? 'on' : ''}>{label}</Link>
                <div className="mega"><div className="wrap">
                  <div><h4>{label}</h4>{ps.map(p => <Link key={p.id} className="l" to={`/product/${p.id}`}>{p.name}</Link>)}<Link className="l" to={to} style={{ color: 'var(--ink)', textDecoration: 'underline' }}>View all {label.toLowerCase()}</Link></div>
                  <div><h4>Also popular</h4>{cats.filter(c => c.id !== catId).slice(0, 5).map(c => <Link key={c.id} className="l" to={`/shop/${c.id}`}>{c.name}</Link>)}<Link className="l" to="/bulk-order">Bulk order form</Link></div>
                  <div className="pic">{ps.slice(0, 2).map(p => <Link key={p.id} to={`/product/${p.id}`}><img src={asset(p.img)} alt="" loading="lazy" />{p.name}</Link>)}</div>
                </div></div>
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function MobileNav() {
  const { cats, panel, setPanel } = useStore();
  const close = () => setPanel(null);
  return (
    <aside className="mnav" aria-label="Menu" aria-hidden={panel !== 'menu'}>
      <div className="top"><span className="serif" style={{ fontSize: 22, letterSpacing: '.2em' }}>MENU</span><button className="ib" aria-label="Close menu" onClick={close}><I.X /></button></div>
      <Link to="/" onClick={close}>Home</Link>
      <Link to="/shop" onClick={close}>Shop all</Link>
      <div className="sub">{cats.map(c => <Link key={c.id} to={`/shop/${c.id}`} onClick={close}>{c.name}</Link>)}</div>
      <Link to="/bulk-order" onClick={close}>Bulk order</Link>
      <Link to="/our-work" onClick={close}>Our work</Link>
      <Link to="/saved" onClick={close}>Saved items</Link>
      <Link to="/about" onClick={close}>About</Link>
      <Link to="/faqs" onClick={close}>FAQs</Link>
      <Link to="/contact" onClick={close}>Contact</Link>
    </aside>
  );
}

export function SearchOverlay() {
  const { products, cat, panel, setPanel, setQuery } = useStore();
  const { navigate } = useRouter();
  const [t, setT] = useState('');
  const input = useRef();
  const open = panel === 'search';
  useEffect(() => { if (open) { setT(''); setTimeout(() => input.current?.focus(), 30); } }, [open]);
  if (!open) return null;
  const q = t.trim().toLowerCase();
  const results = q ? products.filter(p => `${p.name} ${p.fabric} ${cat(p.cat)?.name} ${p.desc}`.toLowerCase().includes(q)) : [...products].sort((a, b) => b.popular - a.popular).slice(0, 5);
  const seeAll = () => { setQuery(t.trim()); setPanel(null); navigate('/shop'); };
  return (
    <div className="search open" role="dialog" aria-label="Search products">
      <div className="box">
        <div className="row">
          <input ref={input} type="search" value={t} placeholder="Search uniforms, shirts, polos" aria-label="Search" onChange={e => setT(e.target.value)} onKeyDown={e => e.key === 'Enter' && seeAll()} />
          <button className="ib" aria-label="Close search" onClick={() => setPanel(null)}><I.X /></button>
        </div>
        <p className="hint">Popular searches</p>
        <div className="pills">{['School uniform', 'Polo', 'Lab coat', 'Scrubs', 'Security', 'Blazer', 'Kurta'].map(x => <button key={x} onClick={() => setT(x)}>{x}</button>)}</div>
        <div className="res">
          {q && !results.length
            ? <p className="hint">No products match “{t}”. Try another word or ask us on WhatsApp.</p>
            : results.slice(0, 10).map(p => <Link key={p.id} to={`/product/${p.id}`} onClick={() => setPanel(null)}><img src={asset(p.img)} alt="" loading="lazy" />{p.name}</Link>)}
          {q && results.length > 0 && <p className="hint" style={{ gridColumn: '1/-1' }}><button className="link" onClick={seeAll}>See all {results.length} results</button></p>}
        </div>
      </div>
    </div>
  );
}

export function EnquiryDrawer() {
  const { list, byId, setQty, removeFromList, panel, setPanel, listMessage, wa, contact, setContact, logEnquiry } = useStore();
  const open = panel === 'list';
  const total = list.reduce((a, x) => a + x.qty, 0);
  const msg = listMessage();
  return (
    <aside className="drawer" aria-label="Enquiry list" aria-hidden={!open}>
      <div className="dh"><h2>Enquiry list</h2><button className="ib" aria-label="Close enquiry list" onClick={() => setPanel(null)}><I.X /></button></div>
      <div className="db">
        {!list.length ? (
          <div className="empty">
            <p>Your enquiry list is empty.</p>
            <p>Add products with colour, size and quantity, then send the whole list to us on WhatsApp for one quote.</p>
            <Link className="btn ghost" to="/shop" onClick={() => setPanel(null)}>Browse products</Link>
          </div>
        ) : list.map((x, i) => {
          const p = byId(x.id); if (!p) return null;
          return (
            <div className="it" key={`${x.id}-${x.colour}-${x.size}`}>
              <Link to={`/product/${p.id}`} onClick={() => setPanel(null)}><img src={asset(p.img)} alt="" loading="lazy" /></Link>
              <div>
                <b>{p.name}</b><small>{x.colour} · Size {x.size}</small>
                <div className="qty">
                  <button aria-label="Less" onClick={() => setQty(i, x.qty - 1)}>−</button>
                  <input type="number" min="1" value={x.qty} aria-label="Quantity" onChange={e => setQty(i, e.target.value)} />
                  <button aria-label="More" onClick={() => setQty(i, x.qty + 1)}>+</button>
                </div>
              </div>
              <button className="rm" onClick={() => removeFromList(i)}>Remove</button>
            </div>
          );
        })}
      </div>
      {list.length > 0 && (
        <div className="df">
          <div className="row">
            <label className="f">Your name<input className="in" autoComplete="name" value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} /></label>
            <label className="f">City<input className="in" autoComplete="address-level2" value={contact.city} onChange={e => setContact({ ...contact, city: e.target.value })} /></label>
          </div>
          <label className="f">School, company or organisation<input className="in" autoComplete="organization" value={contact.org} onChange={e => setContact({ ...contact, org: e.target.value })} /></label>
          <a className="btn wa block" href={wa(msg)} {...external} onClick={() => logEnquiry('Enquiry list', { name: contact.name, organisation: contact.org, city: contact.city, message: msg })}>
            <I.WA /> Send {list.length} item{list.length > 1 ? 's' : ''} ({total} pcs) on WhatsApp
          </a>
          <small>Opens WhatsApp with your list written out. You review it and press Send.</small>
        </div>
      )}
    </aside>
  );
}

export function Modal() {
  const { modal, setModal } = useStore();
  if (!modal) return null;
  const lightbox = modal?.props?.['data-lightbox'];
  return (
    <div className={'modal open' + (lightbox ? ' lightbox' : '')} role="dialog" aria-modal="true" onClick={e => e.target === e.currentTarget && setModal(null)}>
      <div className="mbox">
        <button className="ib x" aria-label="Close" onClick={() => setModal(null)}><I.X /></button>
        {modal}
      </div>
    </div>
  );
}

export function Toast() {
  const { toast, setToast } = useStore();
  return (
    <div className={'toast' + (toast ? ' show' : '')} role="status">
      {toast && <><span>{toast.msg}</span>{toast.action && <button onClick={() => { toast.action.fn(); setToast(null); }}>{toast.action.label}</button>}</>}
    </div>
  );
}

export function Floating() {
  const { wa, site } = useStore();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(scrollY > 800);
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return (
    <>
      <a className="float" href={wa(`Hello ${site.name}, I have an enquiry.`)} {...external} aria-label="Chat on WhatsApp"><I.WA /></a>
      <button className={'totop' + (show ? ' show' : '')} aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>↑</button>
    </>
  );
}

export function Footer() {
  const { site, cats } = useStore();
  const social = [[site.instagram, <I.Instagram key="i" />, 'Instagram'], [site.facebook, <I.Facebook key="f" />, 'Facebook'], [`https://wa.me/${site.whatsapp}`, <I.WA key="w" />, 'WhatsApp']].filter(x => x[0]);
  return (
    <footer className="site">
      <div className="wrap">
        <div className="fg">
          <div className="fbrand"><b>SAMARTHA</b><small>ENTERPRISES</small>
            <p>You design it. We stitch it. Uniforms, shirts, T-shirts, kids wear and custom garments made to order.</p>
            <div className="social">{social.map(([href, icon, label]) => <a key={label} href={href} {...external} aria-label={label}>{icon}</a>)}</div>
          </div>
          <div><h3>Shop</h3><Link to="/shop">Shop all</Link>{cats.map(c => <Link key={c.id} to={`/shop/${c.id}`}>{c.name}</Link>)}</div>
          <div><h3>Company</h3>
            <Link to="/about">About us</Link><Link to="/our-work">Our work</Link><Link to="/bulk-order">Bulk orders</Link><Link to="/faqs">FAQs</Link><Link to="/contact">Contact</Link><Link to="/privacy-policy">Privacy policy</Link>
          </div>
          <div><h3>Talk to us</h3>
            <a href={`https://wa.me/${site.whatsapp}`} {...external}>WhatsApp: {site.phoneDisplay}</a>
            {site.catalogLink && <a href={site.catalogLink} {...external}>Browse our WhatsApp catalog</a>}
            {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
            <p style={{ marginTop: 14 }}>Enquiries are answered on WhatsApp. We share fabric options, a quote and the delivery date there.</p>
          </div>
        </div>
        <div className="copy"><span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span><span>{site.tagline}</span></div>
      </div>
    </footer>
  );
}
