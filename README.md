# Dave Brown | The Natty King

Static site. No build step, no framework: HTML, CSS and one script. GitHub pushes to `main` auto-deploy on Vercel.

## Files
- `index.html`: the page
- `css/styles.css`: all styling
- `js/site.js`: nav, scroll reveals, count-up numbers, gallery filters, photo viewer, contact form
- `vercel.json`: security headers and image caching
- `robots.txt` and `sitemap.xml`: tell search engines and AI crawlers what to read. They, the canonical line and the
  Person block in the head of `index.html` all use `https://thedavebrown.website/`, so update them together if the address
  changes. When titles or records change, update the `award` list in that block too.
- The `google-site-verification` line in the head keeps Google Search Console connected. Don't remove it.
- `assets/brand/`: Dave's logo (`logo.webp`), the crown + DB nav mark (`mark-full.webp`) and the icons
- `assets/records/`: the three USA Powerlifting world record certificates (IDFPA Worlds, Nov 5, 2026)
- `assets/gallery/gallery-01.jpg` through `gallery-32.jpg`: the photo filmstrip
- `assets/og-image.jpg`: the preview image shown when the link is shared

## Contact form
Posts to Formspree (form `xpqvvdga`, routed to Dave's inbox) and stays on the page.
It has a hidden `_gotcha` spam trap. Turn on "Restrict to domain" in the Formspree dashboard too.
`var DEMO` in `js/site.js` must stay `false` on the live site (`true` only simulates sends for previews).

## Managing the gallery
1. Drop new JPGs into `assets/gallery/` (about 1200 to 1400px on the long edge).
2. In `index.html`, copy one `<button class="shot" ...>` line inside `#filmstrip`, point it at the new file,
   and set `data-cat` to `compete`, `service` or `life` so the filter buttons count it.
3. Push to GitHub. Vercel redeploys automatically.

## Titles and records
Titles live in the `.titles` list and records in the `#world-records` section of `index.html`.
Federation name is IDFPA (International Drug Free Powerlifting Association).
Only add results that are confirmed.

## Rollback
If a deploy goes wrong, promote the previous production deployment in Vercel (Deployments tab, "Promote").
