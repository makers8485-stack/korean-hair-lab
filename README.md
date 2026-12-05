# K-Hair Lab

Free English-language tools for people planning a Korean salon visit, served as a static
site on GitHub Pages.

**Live:** https://makers8485-stack.github.io/korean-hair-lab/

## What is in here

| File | Purpose |
|---|---|
| `index.html` | Korean Perm Finder (4 questions → perm, chair time, duration, price guide) and Seoul Salon Price Estimator (service, length, cut → KRW range + USD), plus a guide index section |
| `guides.html` | Guide hub — six English guides and a starting-point router |
| `guide-root-volume-perm.html` | Root volume perm (뿌리볼륨펌): zigzag winding, the ridge, who it suits, ₩110,000 / 90 min / 3–5 months |
| `guide-volume-magic-vs-setting-perm.html` | Volume magic vs. setting perm vs. magic setting, with a decision matrix by thickness and texture |
| `guide-korean-down-perm.html` | Men's side down perm (₩60,000 / ₩80,000 with cut) and iron wave perm (₩160,000) |
| `guide-seoul-salon-prices.html` | Full menu in KRW & USD, length surcharges, cut inclusion, stylist tiers, no tipping |
| `guide-korean-salon-phrases.html` | 30 Korean salon phrases with pronunciation, photo prep, copy-paste booking message |
| `guide-perm-aftercare.html` | First 48 hours, first wash, drying by perm type, 8-week rule, home damage tests |
| `about.html` | Who writes the site, how recommendations and prices are built, what it is not |
| `contact.html` | Contact address and what it can help with |
| `privacy.html` | Privacy policy — tools run in the browser, no accounts, no analytics, no ad cookies today |
| `404.html` | Not-found page |
| `assets/style.css` | Shared styles (responsive, no external fonts or frameworks) |
| `assets/app.js` | All tool logic. No dependencies, no network calls |
| `assets/og-image.png` | Open Graph / Twitter card image (1200×630) |
| `assets/favicon.svg`, `assets/favicon-32.png`, `assets/apple-touch-icon.png` | Icons |
| `robots.txt`, `sitemap.xml` | Crawling and indexing |
| `.nojekyll` | Serve files as-is (no Jekyll processing) |

## Design constraints

- Static only: no build step, no server, no database, no third-party requests.
- Nothing a visitor enters is stored or transmitted; the privacy policy states exactly that.
- Prices are anchored to a real Mapo-gu salon menu (December 2026) and every page that shows
  a figure says it is a range, not a quote.
- Every guide page carries Article / BreadcrumbList / FAQPage JSON-LD, a visible "last reviewed" date, and an author line.
- No affiliate links, no sponsored placements, no ad code until AdSense is approved.

## Running locally

Any static server works, for example:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Deploying

GitHub Pages serves the `main` branch root. To publish a change:

```bash
git add -A && git commit -m "Update content" && git push
```

Pages rebuilds within a minute. When you change `assets/style.css` or `assets/app.js`, bump the
`?v=` number on their `<link>`/`<script>` tags in the HTML so returning visitors do not keep a
cached copy (GitHub Pages caches assets for 10 minutes). Enable Pages once in **Settings → Pages → Deploy from a
branch → `main` / `/ (root)`**.

## Prices (reference)

| Service | Menu name | Price | Time |
|---|---|---|---|
| Root volume perm | 뿌리볼륨펌 | ₩110,000 | 1 h 30 min |
| Volume magic | 볼륨매직 | ₩200,000 | 2–2.5 h |
| Setting perm | 셋팅펌 | ₩200,000 | 2–3 h |
| Magic setting | 매직셋팅 | ₩260,000 | 2–2.5 h |
| Men's iron wave perm | 남자 아이롱웨이브펌 | ₩160,000 | 1 h 30 min |
| Men's cut + side down perm | 커트 + 옆머리 다운펌 | ₩60,000 | 1 h |
| Men's cut + side & back down perm | 커트 + 옆·뒤 다운펌 | ₩80,000 | 1 h |
| Men's dandy cut | 댄디컷 | ₩35,000 | 30 min |

USD figures on the site use a fixed planning rate of ₩1,400 = $1.

## Contact

makers8485@gmail.com
