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

Requirements: Node.js 20+.

```powershell
npm install
```

```powershell
Copy-Item .env.example .env
```

Edit `.env` and set `ADMIN_PASSWORD` and `SESSION_SECRET` (any random string of 16+ characters). Then create and fill the database:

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
| `npm run db:seed` | Reset the catalogue, slots and settings to the sample data (keeps orders; set `SEED_RESET_ORDERS=1` to wipe them too) |
| `npm run db:studio` | Browse the database in Prisma Studio |

## Before a real pilot

- Replace the sample prices and costs in the admin catalogue with **real supplier quotations**.
- Set the real pickup point, delivery area, payment numbers and support contacts in **Settings**.
- Review the policy text in `src/app/(shop)/policies/page.tsx` as a team.
- Add real bouquet photos (Catalogue → Edit → Photo URL); the drawn illustrations are placeholders.
- To deploy (e.g. Vercel), switch `prisma/schema.prisma` to `provider = "postgresql"`, point `DATABASE_URL` at a hosted
  Postgres (Neon, Supabase), and run `npx prisma db push` plus `npm run db:seed` once.

## Tech stack

Next.js 16 (App Router, Server Actions, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 6 (SQLite locally) · Zod · Vitest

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
