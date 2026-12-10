# Comitas — site

Site institucional da Comitas.

## Development

Astro + Tailwind CSS v4, static output. Requires Node.js 22.23.4+ (see `.nvmrc`).

```sh
npm install
npm run dev           # http://localhost:4321
npm run build         # static site in dist/
npm run check         # type and template checks
npm run format        # Prettier (Astro + Tailwind class sorting)
npm run icons         # regenerate raster favicons from src/assets/brand
```

## Structure

| Path | What |
|---|---|
| `src/styles/global.css` | Design tokens (colors, type scale, radii, motion, layout) and utilities |
| `src/components/Button.astro` | Primary and secondary buttons with all interaction states |
| `src/components/Header.astro` | Site header with the wordmark |
| `src/components/Footer.astro` | Floating dark footer |
| `src/layouts/BaseLayout.astro` | HTML shell, fonts, icons, header, footer |
| `src/assets/brand/` | Approved logo files, used as is (see its README for usage rules) |
| `scripts/generate-icons.mjs` | Builds `favicon.ico`, `apple-touch-icon.png` and manifest icons from the brand icon (`npm run icons`) |
| `src/config/site.ts` | Site-wide settings (contact anchor, navigation) |
| `src/config/indexing.ts` | Search indexing switch (site is noindex for now; see `docs/indexing.md`) |
| `src/pages/design.astro` | Internal review page for the design foundation (`/design`, noindex) |

Sources of truth: `docs/copy.md` (approved copy) and `docs/design.md` (visual brief).

### Tokens and utilities

- Colors use the names from `docs/design.md` (`--color-bg`, `--color-fg`, …) and map to Tailwind utilities: `bg-bg`, `text-fg`, `text-fg-muted`, `border-line`, `bg-inverse`, `text-accent`, …
- The accent color lives only in `--color-accent` in `src/styles/global.css`.
- Typography roles: `type-h1`, `type-h2`, `type-h3`, `type-body-lg`, `type-body`, `type-small`, `type-label` (mono, uppercase), `type-caption` (mono).
- Layout: `container-page` (1440px max), `grid-12` (12 columns + gutter), `section-space` (vertical rhythm).
- Text links: `link` (underline drawn left to right).

## Brand

The logo files in `src/assets/brand/` are the approved originals: never redraw them or retype the wordmark with a font. To update the logo, replace the SVGs, copy `comitas-icon-square-dark.svg` to `public/favicon.svg` and run `npm run icons`.

## Hosting

Cloudflare Workers with static assets and a contact endpoint, configured in `wrangler.jsonc`. Workers Builds runs `npm run build`, then deploys `main` to production and creates a Preview URL for every other branch, so each pull request gets its own preview.

## Fonts

[Geist and Geist Mono](https://github.com/vercel/geist-font) by The Geist Project Authors, licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/). Files come from the `@fontsource-variable/geist` and `@fontsource-variable/geist-mono` packages and are self-hosted through Astro's font API. The license ships with the site at `/licenses/geist-ofl.txt`.


## Contact form setup

The endpoint is `worker/index.js`. Configure production and preview independently in Workers settings. Never commit real credentials. Before enabling real email, replace the proposed `[prazo a definir]` in the confirmation copy.

1. Add and verify the sending domain in Resend. In its DNS provider, add the exact DKIM TXT and SPF sending records (typically MX and TXT) that Resend displays; add DMARC if appropriate. Wait for Resend to report the domain verified.
2. Create a Turnstile widget for each production hostname and configure `TURNSTILE_SITE_KEY` as a Worker variable and `TURNSTILE_SECRET_KEY` as a Worker secret. Site keys are public; secret keys are not.
3. Set Worker secrets `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL` (the latter must use the verified domain, e.g. contato@your-domain). Optionally set `CONTACT_FALLBACK_EMAIL` to a public alternative contact address. Use the Cloudflare dashboard or `wrangler secret put NAME`; do not put values in the repository.
4. Without `RESEND_API_KEY`, the endpoint logs only that a test submission was accepted and returns success without delivering or storing its contents. The widget falls back to Cloudflare's public test keys in that mode. This is a preview only: never leave production without the real key, since visitors otherwise see success with no delivery. Real sending refuses test Turnstile keys.
5. The Worker rate limit is 3 requests per IP per 60 seconds, approximated independently at each Cloudflare location. It is not a strict global limit; supplement with a strict rate limit if stronger abuse protection is needed. Invalid attempts count. Test keys and configuration must be set separately in preview if production variables are inherited by the hosting setup.
6. Test the complete real flow with an authorized mailbox after configuration. If internal delivery succeeds but the confirmation fails, the visitor is informed; operators should monitor Worker logs.

Round 0: initial contact form and server endpoint.
