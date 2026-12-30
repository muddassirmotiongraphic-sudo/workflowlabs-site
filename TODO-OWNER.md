# Things only you can provide

The site is complete and runs without these, but each one is shown as a clearly marked placeholder until you add it.

## Content
- [x] **MotionBridge** content: written from the real v49.5 interface and the tester package. Please read it over in `src/content/products.ts` (features, install steps, FAQ).
- [ ] **MotionBridge icon**: put the real icon at `public/products/motionbridge/icon-128.png` and update `media.icon` (a placeholder "MB" tile is used now).
- [ ] **MotionBridge sharper screenshot** (optional): the current one is 423 px wide; a 2× capture looks crisper on high-resolution screens.
- [ ] **MotionBridge live demo**: when you have `MotionBridge-How-It-Works.html`, save it as `public/products/motionbridge/demo.html` and set `media.demo: '/products/motionbridge/demo.html'` — a "Live demo" section then appears on the home and MotionBridge pages.
- [ ] **Grab It**: confirm the one-line description and an expected date in `comingSoon` (`src/content/products.ts`).
- [ ] **Workflow Labs logo**: replace `public/brand/mark.svg` and `src/app/icon.svg` (favicon); adjust `src/components/Logo.tsx` if you have a full wordmark.
- [ ] **About page story**: `src/app/(marketing)/about/page.tsx` — your name/studio and 2–3 sentences.
- [ ] **Social links**: `src/lib/site.ts` → `social` (empty ones stay hidden).

## Decisions to confirm
- [ ] HTML Bridge price: **$29 USD one-time**, including all 0.x/1.x updates? (Licence page says "same major version".)
- [ ] Refund policy (suggested: full refund within 14 days) — `src/app/(marketing)/refunds/page.tsx`.
- [ ] Governing-law country in Terms — `[COUNTRY]`.
- [ ] MotionBridge data/network use for the Privacy policy.
- [ ] Have Privacy, Terms, Licence and Refunds reviewed (they are templates).

## Accounts to create (see README)
- [ ] Supabase project (accounts, database, file storage)
- [ ] Lemon Squeezy store + HTML Bridge product ($29) + webhook
- [ ] Resend account with workflowlabs.store verified
- [ ] Vercel project + domain
- [ ] Email inbox for hello@workflowlabs.store

## Files to upload (in /admin after launch)
- [ ] `MotionBridge-v[VERSION].zip`
- [ ] `PDF-Pack-v1.4.7.zip` (the redesigned plugin folder, zipped)
- [ ] `HTML-Bridge-v0.1.8.zip`
