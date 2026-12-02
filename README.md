# Samartha Enterprises website (React + Vite)

A portfolio and product catalog for Samartha Enterprises. Visitors browse products, build an enquiry list, and send it to the business on WhatsApp (+91 98343 66003). There is no online payment, no visitor login and no database.

**Tech:** React 19, Vite 6, plain CSS, Decap CMS (admin panel), Netlify (hosting + Forms).

---

## 1. Project structure

```
samartha-react/
├── index.html                 Page shell (fonts, SEO tags, hidden Netlify form)
├── package.json               Scripts and dependencies
├── vite.config.js             Vite settings
├── netlify.toml               Hosting settings (build, page routing, caching)
├── public/                    Copied as-is into the built site
│   ├── content/catalog.json   PRODUCTS, CATEGORIES, CONTACT DETAILS, WHATSAPP NUMBER
│   ├── content/sizecharts.json
│   ├── assets/img/            Photos
│   ├── admin/                 Admin panel (Decap CMS)
│   ├── robots.txt, sitemap.xml
└── src/
    ├── main.jsx               Loads catalog.json, starts React
    ├── App.jsx                Page addresses (routes) and overall layout
    ├── router.jsx             Small built-in router (no extra library)
    ├── store.jsx              Shared state: enquiry list, saved items, WhatsApp hand-off
    ├── lib.js                 Helpers
    ├── icons.jsx              SVG icons
    ├── styles.css             All styling
    ├── components/Layout.jsx  Header, menus, search, enquiry drawer, footer, modal, toast
    ├── components/Shared.jsx  Product card, quick view, size chart, gallery
    └── pages/                 Home, Shop, Product, Forms (bulk order, contact), Info (about, work, FAQs, saved, privacy, 404)
```

### Page addresses

| Address | Page |
|---|---|
| `/` | Home |
| `/shop` | All products (filters, sort, search results) |
| `/shop/school` | One category |
| `/product/polo` | One product |
| `/bulk-order` | Bulk order form |
| `/our-work`, `/about`, `/faqs`, `/contact`, `/saved`, `/privacy-policy` | Other pages |

---

## 2. Run it on your computer

### Install once
1. **Node.js 20 LTS** (or newer): https://nodejs.org → download the LTS version → install. Check in a terminal:
   ```bash
   node -v     # should print v20.x or higher
   npm -v
   ```
2. **Git**: https://git-scm.com/downloads
3. **VS Code** (recommended): https://code.visualstudio.com

### Start the site
```bash
cd samartha-react
npm install          # first time only, downloads React and Vite (~1 minute)
npm run dev          # opens http://localhost:5173
```
Edit any file in `src/` and the browser updates instantly. Stop with `Ctrl + C`.

### Build for production
```bash
npm run build        # creates the dist/ folder (the finished website)
npm run preview      # check the built site at http://localhost:4173
```

---

## 3. Deploy to Netlify (free) — step by step

### Option A: quick preview link for the client (5 minutes)
1. Run `npm install` and `npm run build`.
2. Go to https://app.netlify.com/drop and sign up / log in.
3. Drag the **`dist`** folder (not the whole project) onto the page.
4. You get a link like `https://random-name.netlify.app`. Rename it: **Site configuration → Change site name** → e.g. `samartha-enterprises` → link becomes `https://samartha-enterprises.netlify.app`.
5. Send that link to the client.

With Option A, every update means building and dragging `dist` again. Use Option B for the live site.

### Option B: live site with automatic updates (recommended)

**Step 1 — Put the code on GitHub**
1. Create a GitHub account (https://github.com) if you don't have one.
2. Click **New repository** → name `samartha-site` → Private → **Create repository** (don't add a README).
3. In a terminal inside the project folder:
   ```bash
   git init
   git add .
   git commit -m "Samartha Enterprises website"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/samartha-site.git
   git push -u origin main
   ```

**Step 2 — Connect Netlify**
1. https://app.netlify.com → **Add new site → Import an existing project → GitHub**.
2. Allow Netlify to see the `samartha-site` repo and pick it.
3. Netlify reads `netlify.toml`, so the settings fill in by themselves:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Click **Deploy**. After about a minute the site is live at `https://something.netlify.app`. Rename it as in Option A.

From now on, every `git push` updates the live site automatically:
```bash
git add .
git commit -m "Update prices"
git push
```

**Step 3 — Turn on the enquiry backup (Netlify Forms)**
1. Netlify → your site → **Forms** → **Enable form detection**.
2. **Deploys → Trigger deploy → Deploy site** (once, so Netlify finds the form).
3. The form `enquiry` now appears under **Forms**. Every enquiry list, bulk order and contact message is saved there.
4. **Forms → Form notifications → Add notification → Email** → enter the client's email, so they get a copy of each enquiry.

The free plan includes 100 form submissions a month. To turn the backup off, set `"logEnquiries": false` in `public/content/catalog.json`.

**Step 4 — Connect the domain**
1. Buy the domain **in the client's name** (e.g. `samarthaenterprises.in` from GoDaddy, Hostinger, BigRock or Namecheap). About ₹800–1,200 a year.
2. Netlify → **Domain management → Add a domain** → type the domain → **Verify**.
3. Netlify shows DNS records (or nameservers). Copy them into the domain seller's DNS settings.
4. Wait 10 minutes to a few hours. Netlify sets up HTTPS (the padlock) automatically.
5. If the domain is not `samarthaenterprises.in`, replace that text in `public/robots.txt`, `public/sitemap.xml`, `public/admin/config.yml` and `index.html`, then push.

**Step 5 — Get found on Google**
1. https://search.google.com/search-console → add the domain → verify (Netlify DNS makes this easy).
2. Submit `https://YOUR-DOMAIN/sitemap.xml`.
3. Add the website link to the client's Google Business Profile.

---

## 4. Admin panel (client edits products without code)

The admin panel lives at `https://YOUR-SITE/admin/`. It edits `public/content/catalog.json` and uploads photos to `public/assets/img/`. Each save commits to GitHub, and Netlify rebuilds the site in about a minute.

One-time setup (developer):
1. In `public/admin/config.yml`, set `repo: YOUR-USERNAME/samartha-site`.
2. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**
   - Application name: Samartha CMS
   - Homepage URL: your Netlify site address
   - Authorization callback URL: `https://api.netlify.com/auth/done`
   → **Register** → copy the **Client ID** → **Generate a new client secret** and copy it.
3. Netlify → **Site configuration → Access & security → OAuth → Install provider → GitHub** → paste Client ID and Secret.
4. Push the `config.yml` change. Open `/admin/`, click **Login with GitHub**.
5. For the client: create a GitHub account for them and add it to the repo (**Settings → Collaborators**). They log in at `/admin/` the same way.

Menu names on Netlify and GitHub change from time to time. If a step looks different, follow Decap's current guide: https://decapcms.org/docs/github-backend/

**Try the admin panel locally (no login):** uncomment `local_backend: true` in `public/admin/config.yml`, then run `npx decap-server` in one terminal and `npm run dev` in another, and open http://localhost:5173/admin/. Comment the line out again before pushing.

---

## 5. How the "backend" works

There is no server to run. Everything a backend would do is covered:

| Job | How |
|---|---|
| Product data | `public/content/catalog.json`, loaded by React when the page opens |
| Editing products | Decap CMS admin panel → GitHub → Netlify rebuild |
| Orders / enquiries | Pre-filled WhatsApp message to +91 98343 66003 |
| Enquiry record | Netlify Forms (dashboard + email notifications) |
| Visitor's list and saved items | Their own browser (localStorage) |
| Hosting, HTTPS, page routing | Netlify |

If the client later needs logins, an order tracker or a searchable enquiry database, a Node + Express + MongoDB API can replace `catalog.json` without changing the design. The only file that loads data is `src/main.jsx`.

---

## 6. WhatsApp: will it keep working?

Yes. Every button uses WhatsApp's official click-to-chat link (`https://wa.me/919834366003?text=...`). It opens the WhatsApp app on phones and WhatsApp Web on computers. Nothing in the code needs updating for it to keep working. It stops only if:
- the number changes (update `whatsapp` in `catalog.json` or the admin panel), or
- the number stops being an active WhatsApp account.

On the live site WhatsApp opens in a new tab. Inside sandboxed embedded previews, new tabs are blocked, so the site switches to plain links and shows an "Open WhatsApp / Copy message" box for forms automatically.

---

## 7. Launch checklist

- [ ] Replace stock photos in `public/assets/img/` with Samartha's own (see `CREDITS.md`)
- [ ] Fill `email`, `address`, `hours`, `instagram`, `facebook` in `public/content/catalog.json`
- [ ] Add founder story and factory details in `src/pages/Info.jsx` (`About`)
- [ ] Check every product's price, sizes, fabric and colours with the client
- [ ] Check `public/content/sizecharts.json`
- [ ] Review the privacy policy text in `src/pages/Info.jsx` (`Privacy`)
- [ ] Deploy (Option B), enable Forms + email notification
- [ ] Test every WhatsApp button on a real phone
- [ ] Connect the domain, submit sitemap to Google Search Console

See `MAINTENANCE.md` for ongoing updates.
