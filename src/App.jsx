import { useEffect } from 'react';
import { useStore } from './store.jsx';
import { useRouter, match } from './router.jsx';
import { Announce, Header, MobileNav, SearchOverlay, EnquiryDrawer, Modal, Toast, Floating, Footer } from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import { BulkOrder, Contact } from './pages/Forms.jsx';
import { About, Work, Faq, Saved, Privacy, NotFound } from './pages/Info.jsx';

/* All site addresses live here */
function Page() {
  const { path } = useRouter();
  const { cat, byId } = useStore();
  const p = path.replace(/\/+$/, '') || '/';
  let m;
  if (p === '/') return <Home />;
  if (p === '/shop') return <Shop />;
  if ((m = match('/shop/:cat', p)) && cat(m.cat)) return <Shop catId={m.cat} />;
  if ((m = match('/product/:id', p)) && byId(m.id)) return <Product p={byId(m.id)} />;
  if (p === '/bulk-order') return <BulkOrder />;
  if (p === '/contact') return <Contact />;
  if (p === '/about') return <About />;
  if (p === '/our-work') return <Work />;
  if (p === '/faqs') return <Faq />;
  if (p === '/saved') return <Saved />;
  if (p === '/privacy-policy') return <Privacy />;
  return <NotFound />;
}

export default function App() {
  const { panel, setPanel, setModal } = useStore();
  const { path } = useRouter();

  /* close overlays when the page changes */
  useEffect(() => { setPanel(null); setModal(null); }, [path]);

  /* body classes drive the drawer / menu animations in styles.css */
  useEffect(() => {
    document.body.classList.toggle('dopen', panel === 'list');
    document.body.classList.toggle('mopen', panel === 'menu');
  }, [panel]);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') { setPanel(null); setModal(null); } };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <a className="sr" href="#main">Skip to content</a>
      <Announce />
      <Header />
      <main id="main" tabIndex={-1}><Page /></main>
      <Footer />
      <Floating />
      <Toast />
      <div className="shade" onClick={() => setPanel(null)} />
      <MobileNav />
      <SearchOverlay />
      <EnquiryDrawer />
      <Modal />
    </>
  );
}
