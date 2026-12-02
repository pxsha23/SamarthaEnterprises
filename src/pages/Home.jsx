import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store.jsx';
import { Link } from '../router.jsx';
import { asset, external } from '../lib.js';
import { ProductCard, Gallery, Recent, useTitle } from '../components/Shared.jsx';
import * as I from '../icons.jsx';

/* Edit the banner slides here */
const SLIDES = [
  { img: 'factory', em: 'Stand Taller', h: 'You design it. We stitch it.', p: 'Uniforms, shirts, T-shirts, kids wear and custom garments, made to your order in any quantity.', a: ['/shop', 'Shop the catalog'], b: ['/bulk-order', 'Plan a bulk order'] },
  { img: 'school-group', em: 'For schools', h: 'School uniforms for every size from 20 to 36', p: 'Shirts, trousers, skirts and ties matched to your school colours and checks.', a: ['/shop/school', 'View school uniforms'] },
  { img: 'fabric-rolls', em: 'Fabric first', h: 'Choose the fabric, colour and fit before we cut', p: 'Tell us what you need on WhatsApp. We share fabric options and a sample before bulk production.', a: ['/contact', 'Talk to us'], b: ['/shop/medical', 'Medical wear'] }
];

function Hero() {
  const box = useRef();
  const [cur, setCur] = useState(0);
  const go = i => { const n = SLIDES.length; i = (i + n) % n; box.current?.scrollTo({ left: box.current.clientWidth * i, behavior: 'smooth' }); };
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => { const el = box.current; if (el) go(Math.round(el.scrollLeft / el.clientWidth) + 1); }, 6000);
    return () => clearInterval(t);
  }, [tick]);
  const manual = i => { go(i); setTick(t => t + 1); };
  return (
    <section className="hero" aria-label="Featured">
      <div className="slides" ref={box} onScroll={e => setCur(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {SLIDES.map((s, i) => (
          <div className="slide" key={s.img}>
            <img src={asset(s.img)} alt="" loading={i ? 'lazy' : 'eager'} />
            <div className="txt">
              <em>{s.em}</em>
              {i ? <h2>{s.h}</h2> : <h1>{s.h}</h1>}
              <p>{s.p}</p>
              <div className="cta">
                <Link className="btn light" to={s.a[0]}>{s.a[1]}</Link>
                {s.b && <Link className="btn ghost" style={{ color: '#fff', borderColor: '#fff' }} to={s.b[0]}>{s.b[1]}</Link>}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="hnav">
        <div className="dots">{SLIDES.map((_, i) => <button key={i} aria-label={`Slide ${i + 1}`} className={i === cur ? 'on' : ''} onClick={() => manual(i)} />)}</div>
        <button className="ar" aria-label="Previous slide" onClick={() => manual(cur - 1)}>‹</button>
        <button className="ar" aria-label="Next slide" onClick={() => manual(cur + 1)}>›</button>
      </div>
    </section>
  );
}

export default function Home() {
  const { cats, products, cat, site, wa } = useStore();
  const [tab, setTab] = useState('all');
  useTitle('');
  const best = [...products].filter(p => tab === 'all' || p.cat === tab).sort((a, b) => b.popular - a.popular).slice(0, 8);
  const tabs = ['corporate', 'security', 'medical', 'school', 'tshirts'].filter(id => cat(id));

  return (
    <>
      <Hero />
      <div className="trust"><div className="wrap">
        <div><I.Needle /><p style={{ margin: 0 }}><b>Your logo, stitched</b><span>Embroidery or print</span></p></div>
        <div><I.Ruler /><p style={{ margin: 0 }}><b>Every size</b><span>Kids 20 to adult XXL</span></p></div>
        <div><I.Boxes /><p style={{ margin: 0 }}><b>Bulk orders</b><span>Schools, offices, hospitals</span></p></div>
        <div><I.Chat /><p style={{ margin: 0 }}><b>Quote on WhatsApp</b><span>{site.phoneDisplay}</span></p></div>
      </div></div>

      <section className="s"><div className="wrap">
        <h2 className="h2">Shop by category</h2>
        <p className="sub">Every item can be made in your colours and sizes, with your logo.</p>
        <div className="cats">{cats.map(c => <Link key={c.id} className="cat" to={`/shop/${c.id}`}><div className="im"><img src={asset(c.img)} alt="" loading="lazy" /></div><h3>{c.name}</h3></Link>)}</div>
      </div></section>

      <section className="s" style={{ paddingTop: 0 }}><div className="wrap">
        <h2 className="h2">Most requested</h2>
        <p className="sub">The garments our customers order most often.</p>
        <div className="tabs">
          <button className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}>All</button>
          {tabs.map(id => <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{cat(id).name}</button>)}
        </div>
        <div className="grid">{best.map(p => <ProductCard key={p.id} p={p} />)}</div>
        <div style={{ textAlign: 'center', marginTop: 40 }}><Link className="btn ghost" to="/shop">View all products</Link></div>
      </div></section>

      <div className="split">
        <div className="img"><img src={asset('workshop')} alt="Garment workshop" loading="lazy" /></div>
        <div className="txt">
          <h2 className="h2">From fabric to finished garment</h2>
          <p className="sub">We handle the whole job: fabric, cutting, stitching, logo work, checking and packing.</p>
          <ul>
            <li><I.Check /><span>Fabric and colour chosen with you before production</span></li>
            <li><I.Check /><span>A sample piece to approve before the bulk run</span></li>
            <li><I.Check /><span>Logo embroidery or printing in-house</span></li>
            <li><I.Check /><span>Size-wise packing, so distribution is easy</span></li>
          </ul>
          <div><Link className="btn" to="/about">About us</Link></div>
        </div>
      </div>

      <section className="s"><div className="wrap">
        <h2 className="h2">Who we make for</h2>
        <p className="sub">Bulk orders for institutions, and smaller runs for growing teams.</p>
        <div className="ind">
          <Link to="/shop/school"><img src={asset('school-checks')} alt="" loading="lazy" /><div><h3>Schools</h3><p>Shirts, trousers, skirts, ties</p></div></Link>
          <Link to="/shop/corporate"><img src={asset('corporate-blazer')} alt="" loading="lazy" /><div><h3>Companies</h3><p>Suits, shirts, logo polos</p></div></Link>
          <Link to="/shop/medical"><img src={asset('lab-coat')} alt="" loading="lazy" /><div><h3>Hospitals</h3><p>Lab coats and scrubs</p></div></Link>
          <Link to="/shop/security"><img src={asset('security')} alt="" loading="lazy" /><div><h3>Security agencies</h3><p>Guard uniforms and jackets</p></div></Link>
        </div>
      </div></section>

      <section className="s" style={{ background: 'var(--soft)' }}><div className="wrap">
        <h2 className="h2">How ordering works</h2>
        <p className="sub">No online payment and no sign-up. You choose, we talk on WhatsApp.</p>
        <ol className="steps">
          <li><b>Choose your products</b><span>Add items to your enquiry list with colour, size and quantity.</span></li>
          <li><b>Send the list on WhatsApp</b><span>One tap opens WhatsApp with your full list written out.</span></li>
          <li><b>Approve fabric and sample</b><span>We confirm fabric, logo, price and delivery date with you.</span></li>
          <li><b>Production and delivery</b><span>Your order is stitched, checked, packed and delivered.</span></li>
        </ol>
      </div></section>

      <section className="s"><div className="wrap">
        <div className="shead"><div><h2 className="h2">Inside our workshop</h2><p className="sub">Cutting, stitching and finishing under one roof.</p></div><Link to="/our-work">See our work</Link></div>
        <Gallery />
      </div></section>

      <Recent />

      <section className="s cta"><div className="wrap">
        <h2 className="h2">Have something in mind? We can make it.</h2>
        <p className="sub">Send a photo, sketch or sample with the quantity. We reply on WhatsApp with fabric options and a quote.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <a className="btn wa" href={wa(`Hello ${site.name}, I would like a quote.`)} {...external}><I.WA /> Chat on WhatsApp</a>
          <Link className="btn light" to="/bulk-order">Fill the bulk order form</Link>
        </div>
        <p className="note" style={{ color: '#9aa3b5' }}>Photos on this preview are licence-free stock images, to be replaced with Samartha's own product photos.</p>
      </div></section>
    </>
  );
}
