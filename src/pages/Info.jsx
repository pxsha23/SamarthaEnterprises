import { useStore } from '../store.jsx';
import { Link } from '../router.jsx';
import { asset, external } from '../lib.js';
import { ProductCard, Gallery, PageHead, Crumb, useTitle } from '../components/Shared.jsx';
import * as I from '../icons.jsx';

export function About() {
  const { site } = useStore();
  useTitle('About us');
  return (
    <>
      <PageHead title="About Samartha Enterprises" sub={site.tagline} />
      <div className="wrap">
        <div className="about">
          <img src={asset('factory')} alt="Production floor" loading="lazy" />
          <div>
            <h2 className="h2">Garments made on contract</h2>
            <p className="sub">Schools, companies, hospitals, shops, event teams and families tell us what they need. We make it in their fabric, colours, sizes and quantities.</p>
            <p>Our range covers corporate wear, security uniforms, medical wear, school uniforms, shirts, polo and round-neck T-shirts, and children's kurtas. If you need something that is not in the catalog, send a photo or sample on WhatsApp and we will tell you what is possible.</p>
            {/* TODO: add founder story, year started, team size and factory capacity from the client */}
            <p className="note" style={{ textAlign: 'left' }}>Founder story, year started, team size and factory capacity will be added here from the client.</p>
          </div>
        </div>
        <div className="about" style={{ paddingTop: 0 }}>
          <div>
            <h2 className="h2">How we work</h2>
            <ol className="steps" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <li><b>Requirement</b><span>Product, quantity, sizes and deadline.</span></li>
              <li><b>Fabric and sample</b><span>You approve fabric, colour and one sample.</span></li>
              <li><b>Production</b><span>Cutting, stitching, logo work, checking.</span></li>
              <li><b>Delivery</b><span>Packed size-wise and delivered.</span></li>
            </ol>
          </div>
          <img src={asset('fabric-shelf')} alt="Fabric stock" loading="lazy" />
        </div>
      </div>
    </>
  );
}

const WORK = [['school-group', 'School uniforms', 'Shirts, shorts, pinafores and ties'], ['corporate-suit', 'Corporate wear', 'Suits and shirts for offices'], ['scrubs-teal', 'Medical wear', 'Scrubs with name embroidery'], ['security', 'Security uniforms', 'Uniform with printed vest'], ['polo-black', 'Logo polos', 'Company team T-shirts'], ['kids-kurta', 'Kids wear', 'Printed cotton kurtas']];
export function Work() {
  useTitle('Our work');
  return (
    <>
      <PageHead title="Our work" sub="A look at the kinds of orders we make. Photos of delivered orders will be added from the client." />
      <div className="wrap">
        <Crumb items={[['Our work']]} />
        <div className="ind" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,300px),1fr))', paddingBottom: 40 }}>
          {WORK.map(([img, h, p]) => <Link key={img} to="/shop"><img src={asset(img)} alt="" loading="lazy" /><div><h3>{h}</h3><p>{p}</p></div></Link>)}
        </div>
        <h2 className="h2">Workshop</h2>
        <p className="sub">Click a photo to enlarge.</p>
        <Gallery />
        <div style={{ height: 70 }} />
      </div>
    </>
  );
}

/* Edit FAQs here */
const FAQS = [
  ['What is the minimum order quantity?', 'It depends on the product and fabric. Tell us what you need on WhatsApp and we will confirm the minimum with your quote.'],
  ['Can you add our logo?', 'Yes. We can embroider or print your logo, school badge, agency name or staff names. Share your logo file on WhatsApp.'],
  ['Can I see a sample first?', 'Yes. For bulk orders we make a sample piece for you to approve before production starts.'],
  ['How long does an order take?', 'Delivery time depends on quantity, fabric and logo work. We confirm the date with your quote.'],
  ['Do you make custom designs?', 'Yes. Send us a photo, sketch or sample garment and we will tell you what is possible.'],
  ['How do I pay?', 'There is no online payment on this website. Payment terms are agreed with you on WhatsApp before production.'],
  ['Do you deliver outside our city?', 'Ask us on WhatsApp with your location and we will confirm delivery options.']
];
export function Faq() {
  const { site, wa } = useStore();
  useTitle('FAQs');
  return (
    <>
      <PageHead title="Frequently asked questions" sub="Can't find your answer? Ask us on WhatsApp." />
      <div className="wrap">
        <Crumb items={[['FAQs']]} />
        <div className="faq" style={{ paddingBottom: 40 }}>{FAQS.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}</div>
        <div style={{ textAlign: 'center', paddingBottom: 70 }}><a className="btn wa" href={wa(`Hello ${site.name}, I have a question.`)} {...external}><I.WA /> Ask on WhatsApp</a></div>
      </div>
    </>
  );
}

export function Saved() {
  const { saved, byId, addToList, setPanel } = useStore();
  useTitle('Saved items');
  const items = saved.map(byId).filter(Boolean);
  const addAll = () => { items.forEach(p => addToList(p.id)); setPanel('list'); };
  return (
    <>
      <PageHead title="Saved items" sub="Saved in this browser. Add them to your enquiry list when you're ready." />
      <div className="wrap" style={{ paddingTop: 30, paddingBottom: 70 }}>
        {items.length ? (
          <>
            <div style={{ textAlign: 'right', marginBottom: 20 }}><button className="btn" onClick={addAll}>Add all to enquiry list</button></div>
            <div className="grid">{items.map(p => <ProductCard key={p.id} p={p} />)}</div>
          </>
        ) : (
          <div className="empty"><p>You haven't saved anything yet.</p><p>Tap the heart on any product to save it here.</p><Link className="btn ghost" to="/shop">Browse products</Link></div>
        )}
      </div>
    </>
  );
}

export function Privacy() {
  const { site } = useStore();
  useTitle('Privacy policy');
  return (
    <>
      <PageHead title="Privacy policy" />
      <div className="wrap"><div className="prose" style={{ padding: '30px 0 70px' }}>
        <p>This website does not ask you to create an account and does not take payments.</p>
        <h2>What we store</h2>
        <p>Your enquiry list, saved items and recently viewed products are stored only in your own browser so they are there when you come back.</p>
        <h2>Enquiries</h2>
        <p>When you press a WhatsApp button, WhatsApp opens with a message you can edit before sending. A copy of the enquiry details (name, organisation, city, phone if given, and the message) is also kept by our website host so we don't miss enquiries. We use these details only to reply to you.</p>
        <h2>Contact</h2>
        <p>Questions about this policy: WhatsApp {site.phoneDisplay}.</p>
        <p className="note" style={{ textAlign: 'left' }}>Sample policy text. Review with the client before launch.</p>
      </div></div>
    </>
  );
}

export function NotFound() {
  const { site, wa } = useStore();
  useTitle('Page not found');
  return (
    <div className="wrap" style={{ minHeight: '55vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: '60px 0' }}>
      <div>
        <h1 className="h2">This page doesn't exist</h1>
        <p className="sub">The link may be old or mistyped.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link className="btn" to="/">Go to the home page</Link>
          <a className="btn wa" href={wa(`Hello ${site.name}, I have an enquiry.`)} {...external}><I.WA /> Ask on WhatsApp</a>
        </div>
      </div>
    </div>
  );
}
