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

**Não use Build variables para o formulário.** Cadastre as variáveis de runtime em Variables and Secrets.

The endpoint is `worker/index.js`. All of these are **Worker runtime** settings; none is needed in Astro's build or in Settings > Build > Build variables and secrets. In Cloudflare, choose **Workers & Pages > comitas-website > Settings > Variables and Secrets > Add**; select the indicated type for each name. Never commit real values.

| Name | Dashboard type | Purpose |
|---|---|---|
| `RESEND_API_KEY` | Secret | Resend API key; absence enables test mode only on preview or localhost. |
| `CONTACT_TO_EMAIL` | Secret | Recipient for internal messages. |
| `CONTACT_FROM_EMAIL` | Secret | Verified sender address, e.g. `contato@<verified-domain>`; Resend also accepts `Name <address@verified-domain>`. |
| `TURNSTILE_SITE_KEY` | Text / variable | Public production site key declared in `wrangler.jsonc`, served at runtime by `/api/contact-config`, not embedded in Astro's static build. |
| `TURNSTILE_SECRET_KEY` | Secret | Turnstile verification key, server-side only. |
| `CONTACT_FALLBACK_EMAIL` | Text / variable (optional) | Public alternative shown on failure; omit to show only retry guidance. |

Add the Resend domain and publish the exact DKIM TXT and SPF sending records (typically MX and TXT) provided in its dashboard, then wait for verification. Create a managed Turnstile widget for the production hostname; the public production site key is in `wrangler.jsonc`, and its secret belongs in the dashboard. If the site key changes, update the file. Configure production and previews separately; previews do not inherit production secrets and use Cloudflare's public test keys when the Resend key is absent.

Select **Deploy** in the Variables and Secrets drawer to create and activate a Worker version with the new settings. This applies settings to the currently deployed Worker; it does not merge or deploy this PR. After the PR is merged, Workers Builds deploys the new code. No separate Astro rebuild is required just for these runtime values. `keep_vars` preserves dashboard-managed variables across future Wrangler deployments; secrets are retained by Wrangler independently. Confirm the settings remain present after deployment.

Only localhost and this Worker's Cloudflare preview hostnames can enter test mode without `RESEND_API_KEY`; test mode uses Cloudflare test keys regardless of a locally defined production site key, and submissions are not delivered or stored. All other hosts, including `comitas.tech`, `www.comitas.tech` and the production workers.dev hostname, fail closed with HTTP 503 when a required setting is missing. The Worker log lists only the missing variable names, not their values. `CONTACT_FALLBACK_EMAIL` is optional and appears in the form error if configured; otherwise the visitor sees retry guidance.

If production reports missing configuration: in **Workers & Pages > comitas-website > Settings > Variables and Secrets**, select **Production** and verify the five required runtime names above (not **Build > Build variables and secrets**). Add or correct missing entries as the documented type, then select **Deploy** to activate the Worker version. Check the production route and account match the Worker, and consult **Workers & Pages > comitas-website > Observability > Logs** for missing names. Wrangler retains secrets and `keep_vars` preserves dashboard-managed variables on subsequent deploys. Test real delivery only with an authorized mailbox. Real sending refuses Turnstile test keys.

The `CONTACT_RATE_LIMIT` binding is configured in `wrangler.jsonc`, not as a dashboard variable. Its limit is 3 requests per IP per 60 seconds, approximated independently at each Cloudflare location; it is not a strict global limit. Invalid attempts count. If internal delivery succeeds but the confirmation fails, the visitor is informed; operators should monitor Worker logs.

Round 0: initial form. Round 1: visual and interaction review, including internal validation and scrolling adjustments. Round 2: approved contact CTA and button copy.
