# VeerSec — Auditor Rental (`veersec.com`)

Standalone Next.js application for **VeerSec Auditor Rental**, a tier-gated Web3 security researcher marketplace built on the Proof of Audits backend (`auditorRentalRoutes.ts` + `121_auditor_rental.sql`) with Base Sepolia (Chain `84532`) USDC escrow verification.

## What is included

- **`/` (Overview & Marketplace Entry):** Interactive 4-stage escrow inspector (`RentalEscrowFlow`), live filterable auditor roster (`MarketplaceFeed`) with Card & Table views and side-by-side comparison, interactive BigInt slot & rate estimator (`RentalCalculator`), and the 8-state booking machine.
- **`/listings` & `/listings/[listingId]`:** Full auditor directory and individual auditor dossiers with service-type constraints, hourly/daily/monthly USDC rate cards, and slot reservation checkout (`POST /_backend/api/auditor-rental/bookings`).
- **`/bookings`:** End-to-end booking & escrow lifecycle console supporting Base Sepolia RPC receipt inspection (`ethers`), `fund-escrow`, `cancel`, `deliver` proof & artifact refs, `accept-delivery`, `dispute`, 1–5 star `rating`, and `ADMIN` `resolve` / `escalate-stale`.
- **`/auditor`:** Auditor Listing Studio with live tier-gate check (`MIN_LISTING_SCORE = 50`), real-time listing card preview, rate-card updates (`PUT /rate-card`), and unpublish controls.
- **`/contracts`:** Schema, PostgreSQL GiST non-overlap exclusion constraint, chain replay protection, and Fastify API reference.

## Local Development & Verification

```bash
cp .env.example .env.local
npm install
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

## Deploying to `veersec.com`

1. **Vercel project & domain cutover:**
   - Deploy this repo (`vercel --prod`) to your target Vercel project.
   - Detach `veersec.com` / `www.veersec.com` from any older project (such as `ethsecurity-intelligence`) and attach both domains to this project.
2. **Spaceship DNS (`veersec.com` & `www.veersec.com`):**
   - Point apex `A` record to Vercel (`76.76.21.21` or the value shown in Vercel Domains) and `www` `CNAME` to `cname.vercel-dns.com.` (replacing any legacy Netlify CNAME).
3. **Environment variables:**
   - `BACKEND_ORIGIN` (defaults to `https://poa-api-yvaj37rapq-uc.a.run.app`)
   - `NEXT_PUBLIC_SITE_URL` (defaults to `https://veersec.com`)
   - `NEXT_PUBLIC_BASE_SEPOLIA_RPC` (defaults to `https://sepolia.base.org`)
