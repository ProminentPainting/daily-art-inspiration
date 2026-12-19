# Daily Art Inspiration — Netlify Free

A standalone, WordPress-independent digital art gallery. It uses a static frontend, Netlify Functions and Netlify Blobs. New articles and images are written to Blobs at runtime, so daily content additions do **not** require a new production deploy.

## Included
- Responsive editorial gallery homepage and searchable artwork archive, using real imported paintings rather than CSS geometric image placeholders
- Movements & Styles guide and About page
- Dynamic artwork pages with image-specific observations, technique notes, palettes and practical painting exercises, plus Article structured data
- Dynamic XML sitemap and RSS feed
- Protected publishing endpoint (POST /api/publish)
- Unlinked, noindex publisher page; publishing requires a secret token
- Protected one-time importer for 12 archived Daily Art images dated 13–19 December 2026
- Netlify Blobs storage for image and article records

There are no WordPress dependencies, WordPress API calls, WordPress media links, plugins or external CMS requirements. The gallery includes a contextual link to ProminentPainting.com for further painting guides and creative tools.

## Cost controls
The project is designed for Netlify's Free plan. It does not require paid services or custom domains. Check the current Netlify usage dashboard; do not upgrade, buy credits or enable paid add-ons. Posts are published through Netlify Blobs rather than a new deployment each time. Image uploads are capped at 4 MB to leave room under Netlify's buffered function payload limit.

## Deploy
1. Sign up to Netlify and select the Free plan.
2. Import this GitHub repository using **Add new project → Import an existing project**.
3. Build command: `npm run build`; publish directory: `public`; functions directory: `netlify/functions`. These are also set in `netlify.toml`.
4. Add `PUBLISH_TOKEN` under the project's environment variables. Use a long random secret, keep it in Netlify only, and never commit or share it.
5. Deploy once using a free `netlify.app` subdomain. No custom domain is required.
6. Verify `/api/posts`, `/sitemap.xml` and `/feed.xml`. The gallery is empty until the first post is published.

## Publishing
The publishing endpoint expects multipart form data with an Authorization Bearer token and fields: title, excerpt, altText, image (PNG/JPEG/WebP/GIF, max 4 MB), optional contentHtml, movement, medium, labels, palette, postType, date and slug. New artwork posts also require unique learning notes: look, techniques (one per line), borrow, exercise and paletteNote. Article markup is reduced to a safe formatting allowlist; unsafe tags and attributes are removed.

For occasional publishing, visit `/publisher.html`, enter the token, complete the fields and submit. The page does not save the token.

## Automation status
This project provides the receiving endpoint and persistent content store; it does not itself generate AI artwork. A separate authorised automation client must securely transfer the generated image and metadata to `/api/publish`. Do not treat daily publishing as active until that transfer has been connected and a successful real post has been verified.

## Local development
```bash
npm install
npm run dev
```
