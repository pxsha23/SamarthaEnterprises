import { useRef, useState } from 'react';
import { useStore } from '../store.jsx';
import { asset, external } from '../lib.js';
import { PageHead, Crumb, useTitle } from '../components/Shared.jsx';
import * as I from '../icons.jsx';

/* Forms use a button click (not form submit) so they also work inside sandboxed previews. */
const read = form => Object.fromEntries(new FormData(form));

export function BulkOrder() {
  const { cats, products, site, sendWA } = useStore();
  const form = useRef();
  const [err, setErr] = useState('');
  useTitle('Bulk order');

  const send = () => {
    const d = read(form.current);
    const missing = [['name', 'your name'], ['org', 'organisation'], ['product', 'a product'], ['qty', 'quantity']].filter(([k]) => !String(d[k] || '').trim()).map(x => x[1]);
    if (missing.length) { setErr('Please add ' + missing.join(', ') + '.'); return; }
    setErr('');
    const lines = [
      `Name: ${d.name}`, `Organisation: ${d.org} (${d.type})`, d.city && `City: ${d.city}`,
      `Product: ${d.product}`, `Quantity: ${d.qty} pcs`, d.date && `Needed by: ${d.date}`,
      `Logo: ${d.logo}`, d.colours && `Colours: ${d.colours}`, d.notes && `Details: ${d.notes}`
    ].filter(Boolean);
    sendWA(`Hello ${site.name}, bulk order enquiry:\n\n${lines.join('\n')}\n\n(Sent from the website)`, 'Your bulk enquiry is ready', 'Bulk order', { name: d.name, organisation: d.org, city: d.city || '' });
  };

  return (
    <>
      <PageHead title="Bulk order enquiry" sub="Fill in what you know. We will reply on WhatsApp with fabric options, a quote and the delivery date." />
      <div className="wrap">
        <Crumb items={[['Bulk order']]} />
        <div className="bulkgrid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', gap: 'clamp(24px,5vw,60px)', paddingBottom: 70 }}>
          <form ref={form} className="form" noValidate onSubmit={e => { e.preventDefault(); send(); }}>
            <label className="f">Your name <span>*</span><input name="name" required autoComplete="name" /></label>
            <label className="f">Organisation <span>*</span><input name="org" required autoComplete="organization" placeholder="School, company, hospital" /></label>
            <label className="f">Type of organisation<select name="type">{['School', 'Company / office', 'Hospital / clinic', 'Security agency', 'Hotel / restaurant', 'Event / team', 'Shop / reseller', 'Other'].map(x => <option key={x}>{x}</option>)}</select></label>
            <label className="f">City<input name="city" autoComplete="address-level2" /></label>
            <label className="f full">Products needed <span>*</span>
              <select name="product" required defaultValue="">
                <option value="">Choose a product</option>
                {cats.map(c => <optgroup key={c.id} label={c.name}>{products.filter(p => p.cat === c.id).map(p => <option key={p.id}>{p.name}</option>)}</optgroup>)}
                <option>Something else (describe below)</option>
              </select>
            </label>
            <label className="f">Approx. quantity <span>*</span><input name="qty" type="number" min="1" required placeholder="e.g. 250" /></label>
            <label className="f">Needed by<input name="date" type="date" /></label>
            <label className="f">Logo work<select name="logo">{['Embroidery', 'Printing', 'No logo', 'Not sure yet'].map(x => <option key={x}>{x}</option>)}</select></label>
            <label className="f">Colours<input name="colours" placeholder="e.g. navy blazer, white shirt" /></label>
            <label className="f full">Details<textarea name="notes" placeholder="Sizes, fabric preference, sample photos you will share, anything else" /></label>
            <div className="full err" role="alert">{err}</div>
            <div className="full"><button className="btn wa" type="button" onClick={send}><I.WA /> Send enquiry on WhatsApp</button></div>
            <p className="full note" style={{ textAlign: 'left', margin: 0 }}>WhatsApp opens with your answers filled in. Attach your logo or sample photos in the chat.</p>
          </form>
          <div>
            <div style={{ background: 'var(--soft)', padding: 28 }}>
              <h2 className="serif" style={{ fontSize: 26, margin: '0 0 10px' }}>What happens next</h2>
              <ol className="steps" style={{ gridTemplateColumns: '1fr', gap: 18 }}>
                <li><b>We reply on WhatsApp</b><span>Usually with questions about sizes and fabric.</span></li>
                <li><b>You approve a sample</b><span>One piece made to your spec.</span></li>
                <li><b>Bulk production</b><span>Stitched, checked and packed size-wise.</span></li>
              </ol>
            </div>
            <img src={asset('sewing')} alt="" loading="lazy" style={{ marginTop: 18, width: '100%', aspectRatio: '4/3', objectFit: 'cover' }} />
          </div>
        </div>
      </div>
    </>
  );
}

export function Contact() {
  const { site, wa, sendWA } = useStore();
  const form = useRef();
  const [err, setErr] = useState('');
  useTitle('Contact');

  const send = () => {
    const d = read(form.current);
    if (!d.name.trim() || !d.msg.trim()) { setErr('Please add your name and a message.'); return; }
    setErr('');
    sendWA(`Hello ${site.name},\n\n${d.msg}\n\nName: ${d.name}${d.phone ? `\nPhone: ${d.phone}` : ''}`, 'Your message is ready', 'Contact form', { name: d.name, phone: d.phone || '' });
  };

  return (
    <>
      <PageHead title="Contact us" sub="The quickest way to reach us is WhatsApp." />
      <div className="wrap" style={{ paddingBottom: 70 }}>
        <Crumb items={[['Contact']]} />
        <div className="contact">
          <div className="c"><b>WhatsApp</b><p>{site.phoneDisplay}<br />Send your requirement and we reply with a quote.</p><a className="btn wa" href={wa(`Hello ${site.name}, I have an enquiry.`)} {...external}><I.WA /> Chat now</a></div>
          <div className="c"><b>Call us</b><p>{site.phoneDisplay}{site.hours && <><br />{site.hours}</>}</p><a className="btn ghost" href={`tel:+${site.whatsapp}`}>Call</a></div>
          <div className="c"><b>WhatsApp catalog</b><p>Browse our products inside WhatsApp.</p><a className="btn ghost" href={site.catalogLink} {...external}>Open catalog</a></div>
        </div>
        <div className="map">{site.address || 'Google Map and address will be added here from the client.'}</div>
        <h2 className="h2" style={{ marginTop: 50 }}>Send a message</h2>
        <p className="sub">Prefer typing here? We'll open WhatsApp with your message.</p>
        <form ref={form} className="form" style={{ maxWidth: 720, margin: '0 auto' }} noValidate onSubmit={e => { e.preventDefault(); send(); }}>
          <label className="f">Name <span>*</span><input name="name" required autoComplete="name" /></label>
          <label className="f">Phone<input name="phone" type="tel" autoComplete="tel" /></label>
          <label className="f full">Message <span>*</span><textarea name="msg" required /></label>
          <div className="full err" role="alert">{err}</div>
          <div className="full"><button className="btn wa" type="button" onClick={send}><I.WA /> Send on WhatsApp</button></div>
        </form>
      </div>
    </>
  );
}
