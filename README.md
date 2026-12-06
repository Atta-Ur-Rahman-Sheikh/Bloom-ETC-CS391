# Bloom: flowers for GIKI

A campus flower-gifting website for GIKI students, built for the CS391 Entrepreneurship & Technology
Commercialization project. Customers choose or customize a bouquet, see an itemized price as they go, and
pick it up on campus or have it delivered. The team confirms each order with a partner florist before payment.

This build follows the **pilot scope** in the Bloom business model: a small curated catalogue, a guided
builder, a gift finder, order requests with pickup/delivery slots, and a basic admin dashboard.

## Features

**For customers (no account needed)**
- **Catalogue** of ready-made bouquets, filterable by occasion
- **Bouquet builder**: pick stems and wrapping from florist-approved options, with a live itemized price and an optional budget meter
- **Gift finder**: a rule-based questionnaire (occasion, recipient, budget, colours, style) that only suggests available bouquets within budget, and can hand a starting mix to the builder
- **Checkout**: contact details, card message, pickup or delivery slot, substitution consent, and payment method (cash, JazzCash, Easypaisa)
- **Order tracking** by private link, or by order code + phone number, with status timeline and payment instructions
- **Support form** and an order / refund / substitution policy page

**For the team (`/admin`)**
- **Dashboard**: orders this month, revenue, estimated contribution, break-even progress against fixed costs, and the pilot success criteria
- **Orders**: filter and search; confirm, update status, mark paid, adjust the final price, leave a note for the customer
- **Catalogue**: edit bouquets, flowers, wrapping and add-ons (price, supplier cost, availability)
- **Slots**: generate pickup/delivery windows with capacities
- **Support inbox** and **settings** (delivery fee, notice period, payment numbers, pause ordering, announcement)

## Design decisions (from the business model)

| Business model says | How the app does it |
| --- | --- |
| Budget transparency | One pricing function (`src/lib/pricing.ts`) runs in the browser for the live price and again on the server when an order is placed, so the two always agree. |
| AI must not invent products, prices or stock | The gift finder is rule-based (`src/lib/finder.ts`) and only scores real, available catalogue items. An LLM can be added later on top of the same validation. |
| Buy flowers only against confirmed orders | Orders start as **Requested**. The team checks with the florist, then confirms; customers are told not to pay until then. |
| Substitutions only with consent | A checkbox at checkout, highlighted on the admin order page. |
| No payment gateway in the pilot | Manual payment: cash at handover or mobile transfer with the order code as reference, marked paid by the admin. |
| Contribution & break-even | Contribution = product price − supplier cost − 2% payment allowance. Break-even = monthly fixed cost ÷ average contribution (`src/lib/metrics.ts`). |

Supplier costs are stored for reporting but **never sent to the browser**.

## Getting started

Requirements: Node.js 20+ and a Postgres database. The quickest local one is Docker:

```powershell
docker run -d --name bloom-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=bloom -p 5432:5432 postgres:17-alpine
```

```powershell
npm install
```

```powershell
Copy-Item .env.example .env
```

The default `DATABASE_URL` and `DIRECT_URL` match the Docker database above. Edit `.env` and set `ADMIN_PASSWORD` and `SESSION_SECRET` (any random string of 16+ characters). Then create and fill the database:

```powershell
npm run setup
```

```powershell
npm run dev
```

Open http://localhost:3000 for the shop and http://localhost:3000/admin for the dashboard.

### Useful scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Unit tests for pricing, gift finder and unit economics |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm run preview` | Build for Cloudflare and run it locally in the Workers runtime |
| `npm run deploy` | Build for Cloudflare and deploy |
| `npm run db:seed` | Reset the catalogue, slots and settings to the sample data (keeps orders; set `SEED_RESET_ORDERS=1` to wipe them too) |
| `npm run db:studio` | Browse the database in Prisma Studio |

## Before a real pilot

- Replace the sample prices and costs in the admin catalogue with **real supplier quotations**.
- Set the real pickup point, delivery area, payment numbers and support contacts in **Settings**.
- Review the policy text in `src/app/(shop)/policies/page.tsx` as a team.
- Add real bouquet photos (Catalogue → Edit → Photo URL); the drawn illustrations are placeholders.

## Deploying (Cloudflare Workers + Supabase)

The site runs on Cloudflare Workers through the [OpenNext adapter](https://opennext.js.org/cloudflare) and stores data in
Supabase Postgres.

1. **Database.** Create a Supabase project. In *Connect → ORMs → Prisma* (or *Project Settings → Database*) copy two
   connection strings: the **transaction pooler** URL (port 6543) and the **session pooler** URL (port 5432). Put them in
   `.env` as `DATABASE_URL` and `DIRECT_URL`, then create the tables and sample data:

   ```powershell
   npx prisma db push
   ```

   ```powershell
   npm run db:seed
   ```

2. **Cloudflare.** Sign in once, then store the secrets the Worker needs (paste the values when asked; use the 6543 URL
   for `DATABASE_URL`):

   ```powershell
   npx wrangler login
   ```

   ```powershell
   npx wrangler secret put DATABASE_URL
   ```

   Repeat for `ADMIN_PASSWORD` and `SESSION_SECRET`. The Worker is created on first deploy, so if `secret put` asks to
   create it, say yes.

3. **Deploy.** `npm run deploy` builds with OpenNext and uploads the Worker. The build creates symlinks, which Windows
   only allows with *Developer Mode* on (Settings → System → For developers) or inside WSL. Without either, build in
   Docker instead:

   ```powershell
   docker run --rm -it -v "${PWD}:/src:ro" -e CLOUDFLARE_API_TOKEN -w /app node:24-bookworm bash -c "tar -C /src --exclude=./node_modules --exclude=./.next --exclude=./.open-next -cf - . | tar -xf - && npm ci && npm run deploy"
   ```

   (Create `CLOUDFLARE_API_TOKEN` from the *Edit Cloudflare Workers* template in the Cloudflare dashboard.)

`npm run preview` runs the Worker build locally against the database in `.dev.vars` (copy of `.env`).

## Tech stack

Next.js 16 (App Router, Server Actions, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 6 + Postgres (Supabase) · Cloudflare Workers via OpenNext · three.js / React Three Fiber · Zod · Vitest

## Project structure

```
prisma/            schema and seed data
src/lib/           pricing, gift finder, metrics, auth, db helpers
src/app/(shop)/    customer pages
src/app/admin/     admin login and dashboard
src/components/    shared UI (bouquet illustration, price breakdown, ...)
```

## Team

Atta Ur Rahman Sheikh · Abdul Moiz Khan · Ahmer Khattak · Talal Iqbal · Mazhar Guftar
