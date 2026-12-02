import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store.jsx';
import { asset, external, itemLine, sizeType } from '../lib.js';
import { ProductCard, PriceText, SizeChart, Crumb, Recent, useTitle } from '../components/Shared.jsx';
import * as I from '../icons.jsx';

export default function Product({ p }) {
  const { cat, products, site, wa, addToList, saved, toggleSave, pushRecent, setModal, showToast } = useStore();
  const c = cat(p.cat);
  const [colour, setColour] = useState(p.colours[0]?.name || '');
  const [size, setSize] = useState('Mixed sizes');
  const [qty, setQty] = useState(1);
  const pics = [[p.img, p.name], ['fabric-shelf', 'Fabric options'], ['sewing', 'Stitching detail']];
  const [pic, setPic] = useState(0);
  const zoomImg = useRef();
  useTitle(p.name);

  useEffect(() => { pushRecent(p.id); setColour(p.colours[0]?.name || ''); setSize('Mixed sizes'); setQty(1); setPic(0); }, [p.id]);

  const related = products.filter(x => x.cat === p.cat && x.id !== p.id).concat(products.filter(x => x.cat !== p.cat)).slice(0, 4);
  const q = Math.max(1, parseInt(qty, 10) || 1);
  const msg = `Hello ${site.name}, I would like a quote for:\n\n${itemLine(p, { colour, size, qty: q }, 1)}\n\n(Sent from the website)`;
  const isSaved = saved.includes(p.id);

  const zoom = e => { const r = e.currentTarget.getBoundingClientRect(); const z = zoomImg.current; z.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; z.style.transform = 'scale(1.8)'; };

  return (
    <>
      <div className="wrap">
        <Crumb items={[[c?.name, `/shop/${p.cat}`], [p.name]]} />
        <div className="pd">
          <div className="gallery">
            <div className="thumbs">
              {pics.map(([src, alt], i) => <button key={i} className={i === pic ? 'on' : ''} aria-label={`Show ${alt}`} onClick={() => setPic(i)}><img src={asset(src)} alt="" loading="lazy" /></button>)}
            </div>
            <div className="zoom" onMouseMove={zoom} onMouseLeave={() => { zoomImg.current.style.transform = ''; }}>
              <img ref={zoomImg} src={asset(pics[pic][0])} alt={p.name} />
            </div>
          </div>
          <div>
            {p.tag && <span className={'tag' + (p.tag === 'Bestseller' ? ' gold' : '')} style={{ position: 'static', display: 'inline-block', marginBottom: 10 }}>{p.tag}</span>}
            <h1>{p.name}</h1>
            <div className="sku">{c?.name} · Code SE-{p.id.toUpperCase().slice(0, 10)}</div>
            <div className="price"><PriceText p={p} /></div>
            <p className="tax">{p.price ? 'Bulk rates on request.' : 'Price depends on fabric, quantity and logo work. Send an enquiry for a quote.'}</p>
            <p>{p.desc}</p>

            <div className="opt">
              <div className="lab"><span>Colour: <b>{colour}</b></span></div>
              <div className="swatches">{p.colours.map(x => <button key={x.name} className={x.name === colour ? 'on' : ''} style={{ background: x.hex }} aria-label={x.name} title={x.name} onClick={() => setColour(x.name)} />)}</div>
            </div>
            <div className="opt">
              <div className="lab"><span>Size: <b>{size}</b></span><button className="link" onClick={() => setModal(<SizeChart type={sizeType(p)} />)}>Size chart</button></div>
              <div className="sizes">
                <button className={size === 'Mixed sizes' ? 'on' : ''} onClick={() => setSize('Mixed sizes')}>Mixed</button>
                {p.sizes.map(s => <button key={s} className={s === size ? 'on' : ''} onClick={() => setSize(s)}>{s}</button>)}
              </div>
            </div>
            <div className="opt">
              <div className="lab"><span>Quantity (pieces)</span></div>
              <div className="qty">
                <button aria-label="Less" onClick={() => setQty(Math.max(1, q - 1))}>−</button>
                <input type="number" min="1" value={qty} aria-label="Quantity" onChange={e => setQty(e.target.value)} />
                <button aria-label="More" onClick={() => setQty(q + 1)}>+</button>
              </div>
            </div>
            <div className="buy">
              <button className="btn" onClick={() => addToList(p.id, colour, size, q)}>Add to enquiry list</button>
              <a className="btn wa" href={wa(msg)} {...external}><I.WA /> Enquire now</a>
            </div>
            <button className="link" style={{ textDecoration: 'none' }} onClick={() => toggleSave(p.id)}>{isSaved ? '♥ Saved' : '♡ Save for later'}</button>

            <div className="perks">
              <div><I.Tag /><span>Custom logo embroidery or printing available</span></div>
              <div><I.Shield /><span>Sample piece before bulk production</span></div>
              <div><I.Truck /><span>Delivery time confirmed with your quote</span></div>
            </div>
            <div className="ptabs">
              <details open><summary>Details</summary><div className="body"><dl>
                <dt>Fabric</dt><dd>{p.fabric}</dd><dt>Fit</dt><dd>{p.fit}</dd>
                <dt>Colours</dt><dd>{p.colours.map(x => x.name).join(', ')}</dd>
                <dt>Sizes</dt><dd>{p.sizes[0]} to {p.sizes[p.sizes.length - 1]}</dd>
                <dt>Minimum order</dt><dd>Confirmed with your quote</dd>
              </dl></div></details>
              <details><summary>Customisation</summary><div className="body">Add your school, company or hospital logo by embroidery or print. Names, badges, epaulettes and contrast piping can be added. Share your logo file on WhatsApp.</div></details>
              <details><summary>Fabric care</summary><div className="body">Machine wash cold with similar colours. Do not bleach. Warm iron. Dry in shade to keep colours bright.</div></details>
              <details><summary>Delivery and payment</summary><div className="body">Delivery time depends on quantity and is confirmed with your quote. Payment terms are agreed on WhatsApp before production starts. There is no online payment on this website.</div></details>
            </div>
            <div className="share">Share:
              <a href={wa(`Have a look at this: ${p.name} from ${site.name} ${location.href}`)} {...external}>WhatsApp</a>
              <button className="link" onClick={() => navigator.clipboard?.writeText(location.href).then(() => showToast('Link copied'), () => showToast('Copy the address from the address bar'))}>Copy link</button>
            </div>
          </div>
        </div>
        <h2 className="h2" style={{ marginTop: 20 }}>You may also like</h2>
        <div className="grid" style={{ margin: '30px 0' }}>{related.map(x => <ProductCard key={x.id} p={x} />)}</div>
      </div>
      <Recent skip={p.id} />
    </>
  );
}
