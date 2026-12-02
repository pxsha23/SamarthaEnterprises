# Maintenance guide

## Where to change things

| Change | Where |
|---|---|
| Add, edit or hide a product | Admin panel → Products, or `public/content/catalog.json` |
| Change a price | Same place. Empty price shows "Ask for price" |
| Change the WhatsApp number | Admin panel → Business details, or `whatsapp` in `catalog.json` (digits only, with 91) |
| Add a category | Admin panel → Categories. Products link to it by its ID; it gets its own page at `/shop/ID` |
| Replace a photo | Upload in the admin panel, or put a file in `public/assets/img/` and update the path |
| Size charts | `public/content/sizecharts.json` |
| Home banner slides | `SLIDES` at the top of `src/pages/Home.jsx` |
| Top announcement bar | `Announce` in `src/components/Layout.jsx` |
| Menu items | `NAV_MAIN` in `src/components/Layout.jsx` |
| FAQs | `FAQS` in `src/pages/Info.jsx` |
| About page text | `About` in `src/pages/Info.jsx` |
| Colours and fonts | Variables at the top of `src/styles.css` |
| Add a new page | Create a component in `src/pages/`, add a line in `Page()` in `src/App.jsx`, add a link in the footer or menu |

After editing code: `npm run dev` to check, then `git add . && git commit -m "what changed" && git push`. Netlify publishes in about a minute.

## Adding a product by hand

Copy an existing product block in `public/content/catalog.json`, change its values, and keep commas between blocks correct. Check the file at https://jsonlint.com before pushing. If the JSON is broken, the site shows "The catalog could not load"; fixing the file fixes the site.

```json
{
  "id": "hotel-apron",
  "cat": "corporate",
  "name": "Hotel staff apron",
  "img": "/assets/img/hotel-apron.jpg",
  "fit": "One size",
  "fabric": "Cotton canvas",
  "colours": [{ "name": "Black", "hex": "#151515" }],
  "sizes": ["Free size"],
  "price": "",
  "tag": "New",
  "popular": 5,
  "desc": "Bib apron with two pockets and logo embroidery."
}
```

Add `"hidden": true` to hide a product without deleting it.

## Photos

- Products: portrait 4:5 (for example 1000 × 1250 px), plain background, under 200 KB
- Banners: landscape about 1600 × 900 px, under 300 KB
- Compress at https://squoosh.app before uploading
- File names: lowercase, dashes, no spaces (`school-shirt-white.jpg`)

## Monthly checklist (about 30 minutes)

- [ ] Open the site on a phone and a computer; tap a few WhatsApp buttons
- [ ] Netlify → Forms: read new enquiries, delete spam
- [ ] Netlify → Deploys: last deploy succeeded (green)
- [ ] Ask the client for new products, price changes or photos
- [ ] Domain renewal date (renew a month early)
- [ ] Google Search Console: any errors

## Every 6 months

- [ ] `npm outdated` → `npm update` → `npm run build` → test → push (keeps React and Vite patched)
- [ ] Check that the admin panel still loads (`decap-cms@^3` in `public/admin/index.html`)
- [ ] Refresh banner photos and "Most requested" products (`popular` value)

## If something breaks

| Problem | Fix |
|---|---|
| "The catalog could not load" | `catalog.json` has a typo. Fix it, or roll back (below) |
| Netlify deploy failed (red) | Open the deploy log. Usually a code typo; run `npm run build` locally to see the same error |
| Page shows "This page doesn't exist" on refresh | `netlify.toml` redirect missing. Make sure the file is in the repo root |
| Photos missing | `img` path doesn't match the file in `public/assets/img/` (names are case-sensitive) |
| WhatsApp opens the wrong number | Fix `whatsapp` in `catalog.json` |
| Admin login fails | Check the OAuth provider in Netlify and the `repo:` line in `public/admin/config.yml` |
| Enquiries not in Netlify Forms | Form detection off, or the hidden `enquiry` form was removed from `index.html` |

**Roll back:** Netlify → Deploys → pick an older deploy → **Publish deploy**. The site is back to that version instantly. Then fix the problem in code and push.

## Handover to the client

- Domain, Netlify site and GitHub repo should be owned by (or transferred to) the client; add yourself as a collaborator
- Give them: the site link, the `/admin/` link, a 5-minute screen recording of adding a product, and your support contact
- Agree in writing what monthly maintenance covers (e.g. up to 2 hours of changes, monthly check, domain renewal reminders)
