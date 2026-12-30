# Workflow Labs — workflowlabs.store

Marketing site, accounts, gated plugin downloads and payments for Workflow Labs.

- **Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (auth, Postgres, storage) · Lemon Squeezy (payments) · Resend (email) · Vercel (hosting)
- **Products:** MotionBridge v50 (flagship, free — Figma → After Effects / Illustrator), PDF Pack (free), HTML Bridge ($29). Coming soon: Grab It.
- **Still to provide:** see [`TODO-OWNER.md`](TODO-OWNER.md).

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in what you have; the public site works with nothing filled in
npm run dev                  # http://localhost:3000
```

Checks:

```bash
npm run check      # type-check + lint + unit tests
npm run build
npm run test:e2e   # browser tests (builds must exist: run `npm run build` first)
```

## How the site is organised

| What | Where |
| --- | --- |
| All product content (names, prices, features, FAQ, images, changelog) | `src/content/products.ts` |
| Site name, email, social links | `src/lib/site.ts` |
| Colours, type, buttons, glass, animations | `src/app/globals.css` |
| Public pages | `src/app/(marketing)/` |
| Sign-up / sign-in pages | `src/app/(auth)/` |
| My plugins, purchases, settings | `src/app/account/` |
| Admin (uploads, orders, waitlist) | `src/app/admin/` |
| Download, webhook and helper APIs | `src/app/api/` |
| Server actions (forms) | `src/app/actions.ts` |
| Access rules (who can download/buy) | `src/lib/access.ts` |
| Database schema and security rules | `supabase/migrations/0001_init.sql` |

### Add a new product

1. Add an entry to `products` in `src/content/products.ts` (copy an existing one). Put its images in `public/products/<slug>/`.
2. Paid? Set `price: { type: 'paid', amount, currency: 'USD', label: '$X', lemonVariantEnv: 'LEMONSQUEEZY_VARIANT_<NAME>' }`, create the product in Lemon Squeezy, and add that env var.
3. Deploy, then upload its ZIP in **/admin → Upload a new version**.

The product page, cards, footer, sitemap, structured data and dashboard update automatically. To list it as upcoming instead, add it to `comingSoon`.

**Home page rule:** the home page describes only the product marked `featured: true` (currently MotionBridge). Other tools are only linked via "See all tools".

### Release a new plugin version

1. **/admin → Upload a new version**: choose the product, enter the version (e.g. `1.4.8`), select the ZIP, add notes. It becomes the latest download immediately.
2. Add the release to that product's `changelog` (and bump `version`/`updatedAt`) in `products.ts` so the public pages and RSS feed show it.

Vercel limits request bodies to 4.5 MB. For bigger ZIPs, upload the file in Supabase → Storage → `plugin-files` (path `<slug>/<version>/<slug>-<version>.zip`) and insert the row in `product_versions` with `is_latest = true`.

## Set up the services

### 1. Supabase (accounts, database, files)
1. Create a project at supabase.com (choose a region near your users).
2. **SQL editor:** run `supabase/migrations/0001_init.sql`. It creates the tables, security rules and the private `plugin-files` bucket.
3. **Authentication → URL configuration:** Site URL `https://workflowlabs.store`; add redirect URLs `https://workflowlabs.store/auth/callback` and `http://localhost:3000/auth/callback`.
4. **Authentication → Providers:** keep Email on with "Confirm email" enabled. Enable **Google** (create OAuth credentials in Google Cloud Console; authorised redirect URI is shown on that screen).
5. **Authentication → Emails → SMTP settings:** use Resend's SMTP (`smtp.resend.com`, user `resend`, password = your Resend API key) and sender `hello@workflowlabs.store`, so verification emails come from your domain. Customise the templates with your branding.
6. Copy the URL, anon key and service-role key into your env vars.
7. After signing up on the live site with hello@workflowlabs.store, run `supabase/seed.sql` to make that account an admin.

### 2. Lemon Squeezy (payments for HTML Bridge)
1. Create a store; complete identity and payout setup.
2. Create the product **HTML Bridge**, single payment **$29**. Copy the **variant ID** → `LEMONSQUEEZY_VARIANT_HTML_BRIDGE`.
3. **Settings → API:** create a key → `LEMONSQUEEZY_API_KEY`; store ID → `LEMONSQUEEZY_STORE_ID`.
4. **Settings → Webhooks:** URL `https://workflowlabs.store/api/webhooks/lemonsqueezy`, events `order_created` and `order_refunded`, choose a signing secret → `LEMONSQUEEZY_WEBHOOK_SECRET`.
5. Do everything in **test mode** first (test card `4242 4242 4242 4242`). When it works, switch the store to live, then replace the API key, variant ID and webhook secret with the live ones.

### 3. Resend (contact form, waitlist and auth emails)
Add and verify `workflowlabs.store` (DNS records), create an API key → `RESEND_API_KEY`.

### 4. Vercel (hosting) and the domain
1. Push this folder to a GitHub repository and import it in Vercel.
2. Add every variable from `.env.example` (with `NEXT_PUBLIC_SITE_URL=https://workflowlabs.store`).
3. **Domains:** add `workflowlabs.store` and `www.workflowlabs.store`, then point your registrar's DNS to Vercel as shown. `www` redirects to the main domain.
4. Optional: enable **Analytics** in Vercel (cookie-free; the script loads automatically on Vercel).

## Testing with real services (manual checklist)

The automated tests cover the public site, form validation, access rules, the payment webhook logic and the database rules. These flows need real keys, so check them once after setup:

- [ ] Sign up with email → verification email arrives from hello@workflowlabs.store → link signs you in and returns you to the product page.
- [ ] Download PDF Pack and MotionBridge from My plugins; the install dialog appears.
- [ ] Signed in but unverified → download button asks you to verify.
- [ ] HTML Bridge → Buy — $29 → test checkout → back on My plugins, "Finishing your purchase…" turns into the Download button.
- [ ] Refund that order in Lemon Squeezy → HTML Bridge download is no longer available.
- [ ] Buy with an email that has no account → sign up with that email → HTML Bridge is owned.
- [ ] Google sign-in, password reset, change email, delete account.
- [ ] Contact form and waitlist emails arrive.
- [ ] /admin: upload a ZIP, grant access, export waitlist CSV.

## Notes and limits
- Rate limiting is per server instance (fine for launch). For heavy traffic, move it to a shared store such as Upstash Redis (`src/lib/rate-limit.ts`).
- Download files are never public: every download is checked on the server and served through a 60-second signed link. People who download a ZIP can still share it; the licence forbids that, but files themselves are not copy-protected.
- Legal pages are templates — have them reviewed before launch.
