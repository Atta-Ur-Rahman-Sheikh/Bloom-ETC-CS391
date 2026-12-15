<div align="center">
  <img src="docs/assets/bloom-banner.svg" alt="Bloom — Flowers for GIKI" width="1000" />
  <h1>Bloom</h1>
  <p><strong>A campus flower shop and 3D bouquet builder for GIKI.</strong></p>
  <p>
    <a href="https://bloom-giki.atta-dev.workers.dev/"><img src="https://img.shields.io/badge/OPEN_BLOOM-LIVE_SHOP-A83464?style=for-the-badge&amp;labelColor=1D1626" alt="Open the live Bloom shop" /></a>
    <a href="#quick-start"><img src="https://img.shields.io/badge/QUICK_START-LOCAL_SETUP-53633F?style=for-the-badge&amp;labelColor=1D1626" alt="Local setup instructions" /></a>
  </p>
</div>

[![Next.js 16](https://img.shields.io/badge/Next.js-16-743955?style=for-the-badge&labelColor=1D1626&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-3D6475?style=for-the-badge&labelColor=1D1626&logo=react&logoColor=white)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/three.js-3D-694D91?style=for-the-badge&labelColor=1D1626&logo=threedotjs&logoColor=white)](#shop-experience)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3E695C?style=for-the-badge&labelColor=1D1626&logo=supabase&logoColor=white)](#deployment)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-98504B?style=for-the-badge&labelColor=1D1626&logo=cloudflare&logoColor=white)](#deployment)

**[Shop experience](#shop-experience)** · **[Order flow](#order-flow)** · **[Admin dashboard](#admin-dashboard)** · **[Architecture](#architecture)** · **[Quick start](#quick-start)** · **[Deployment](#deployment)**

## Shop experience

Bloom is a student-run pilot for GIKI's **CS391 Entrepreneurship & Technology Commercialization** course. Customers can order as guests and choose campus pickup or delivery. The team confirms availability and the final price with a partner florist before the customer pays.

| Feature | What customers can do |
| :--- | :--- |
| [Bouquets](https://bloom-giki.atta-dev.workers.dev/bouquets) | Browse ready-made bouquets, filter by occasion, and turn the 3D preview to see the arrangement. |
| [Build your own](https://bloom-giki.atta-dev.workers.dev/build) | Pick stems, wrapping, and extras such as a card or chocolates. See the bouquet change in 3D, watch the itemized price update, or set a budget. |
| [Gift quiz](https://bloom-giki.atta-dev.workers.dev/finder) | Answer questions about the recipient, occasion, budget, colours, and style. Recommendations come from the available catalogue and can give the builder a starting point. |
| Checkout | Add contact details and a card message, pick an open time slot, and say whether substitutions are allowed. |
| [Tracking](https://bloom-giki.atta-dev.workers.dev/track) and [support](https://bloom-giki.atta-dev.workers.dev/support) | Follow the order by private link or with the order code and phone number. Contact the team about changes, cancellations, or problems. |
| iPhone Home Screen | Add Bloom from Safari as a web app with its own icon and window. |

## Order flow

| Customer | Bloom team |
| :--- | :--- |
| Chooses a bouquet and submits an order request. | Checks stock with the partner florist and confirms the final price. |
| Checks the tracking page for confirmation and payment instructions. | Prepares the bouquet and updates its status through handover. |
| Pays cash at handover or transfers via JazzCash or Easypaisa. | Verifies and records payment in the dashboard. |

See the [shop policies](https://bloom-giki.atta-dev.workers.dev/policies) for cancellations, refunds, and substitutions.

## Admin dashboard

[Open the admin dashboard](https://bloom-giki.atta-dev.workers.dev/admin) and sign in with the configured admin password.

- **Orders.** Search and filter requests, confirm availability, adjust the final price, record payments, and add customer-facing notes.
- **Catalogue and slots.** Manage bouquets, stems, wrapping, extras, and availability. Create pickup or delivery windows and set their capacity.
- **Support and settings.** Review incoming requests, update payment and contact information, edit delivery fees and lead time, or pause ordering.
- **Pilot metrics.** Review order volume, completed-order revenue, estimated contribution, and break-even progress.

## Architecture

```mermaid
flowchart LR
    Shop["Customer shop"] --> App["Next.js App Router"]
    Admin["Admin dashboard"] --> App
    Scene["Interactive bouquet<br/>Three.js + React Three Fiber"] --- Shop
    App --> Actions["Server Actions<br/>Orders, settings, and support"]
    Actions --> DB[("Supabase Postgres")]
    App --> DB
```

Cloudflare Workers hosts the Next.js app through OpenNext. Prisma connects to Supabase Postgres. The UI uses Tailwind CSS and the server validates forms with Zod.

| Pilot decision | Implementation |
| :--- | :--- |
| Itemized pricing | [Shared pricing logic](src/lib/pricing.ts) calculates the estimate in the browser and runs again on the server when the order is submitted. Supplier costs stay on the server. |
| Catalogue-based recommendations | The [rule-based finder](src/lib/finder.ts) ranks available bouquets against the customer's answers and budget. |
| Manual payment and substitutions | Staff record payments after confirmation, and the customer's substitution preference is visible on the order. |
| Unit economics | [Pilot metrics](src/lib/metrics.ts) subtract supplier costs and a 2% allowance from the product subtotal. Break-even uses monthly fixed cost and average contribution on completed orders. |

## Quick start

Use **Node.js 24** and PostgreSQL. The commands below use PowerShell and Docker. An existing Postgres database also works if you update the connection strings in `.env`.

**1. Clone and install**

```powershell
git clone https://github.com/Atta-Ur-Rahman-Sheikh/Bloom-ETC-CS391.git
cd Bloom-ETC-CS391
npm ci
Copy-Item .env.example .env
```

**2. Start a local database**

```powershell
docker run -d --name bloom-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=bloom -p 127.0.0.1:5432:5432 postgres:17-alpine
```

**3. Configure and run Bloom**

Set `ADMIN_PASSWORD` and a random `SESSION_SECRET` of at least 16 characters in `.env`. The database URLs in [the example file](.env.example) match the local container above.

```powershell
npm run setup
npm run dev
```

Open the [local shop](http://localhost:3000) or [local admin dashboard](http://localhost:3000/admin).

<details>
<summary><strong>Environment variables</strong></summary>

| Variable | Used for |
| :--- | :--- |
| `DATABASE_URL` | Application database connection. Use Supabase's transaction pooler in production. |
| `DIRECT_URL` | Prisma schema setup and seeding. Use the session pooler or a direct connection. |
| `ADMIN_PASSWORD` | Password for the admin dashboard. |
| `SESSION_SECRET` | Signs admin sessions and private order-tracking links. |

</details>

<details>
<summary><strong>Development commands</strong></summary>

| Command | Purpose |
| :--- | :--- |
| `npm test` | Run Vitest checks for pricing, gift recommendations, and unit economics. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Create a Next.js production build. |
| `npm run db:studio` | Browse the configured database in Prisma Studio. |
| `npm run db:seed` | Replace the sample catalogue and regenerate unbooked slots. Use this on a disposable or newly provisioned database. |
| `npm run preview` | Run an OpenNext build in the local Workers runtime. Use a local database in `.dev.vars`. |

</details>

## Deployment

Bloom runs on **Cloudflare Workers + Supabase**. The Worker name and asset binding are set in [`wrangler.jsonc`](wrangler.jsonc).

1. **Provision Postgres.** On a new Supabase project, configure `DATABASE_URL` with the transaction pooler and `DIRECT_URL` with the session pooler or direct connection. Run `npm run db:push` to initialize the schema. Run `npm run db:seed` only if you want the sample data on that new database.
2. **Configure the Worker.** Authenticate with `npx wrangler login`. Create an ignored `.env.deploy` file containing the production `DATABASE_URL`, `ADMIN_PASSWORD`, and `SESSION_SECRET`.
3. **Build and publish.** Run the command below. On Windows, use Developer Mode or build in WSL if OpenNext cannot create symlinks.

```powershell
npm run deploy -- --secrets-file .env.deploy
```

<details>
<summary><strong>Before accepting real orders</strong></summary>

- Replace the sample prices and costs with supplier quotes.
- Confirm pickup, delivery, payment, and support details in [Settings](https://bloom-giki.atta-dev.workers.dev/admin/settings).
- Review the [policy text](src/app/%28shop%29/policies/page.tsx) and confirm the pilot terms with the team.
- Add product photos to the catalogue if available and publish the relevant pickup and delivery slots.

</details>

## Project structure

<details>
<summary><strong>Explore the source tree</strong></summary>

```text
prisma/               Database schema and sample data
src/app/(shop)/       Catalogue, builder, gift quiz, checkout, and tracking
src/app/admin/        Admin sign-in, orders, catalogue, and settings
src/components/three/ Bouquet preview, flowers, wrapping, and accessories
src/lib/              Pricing, recommendations, metrics, auth, and database
docs/assets/          README artwork
```

</details>

## Team

Atta Ur Rahman Sheikh, Abdul Moiz Khan, Ahmer Khattak, Talal Iqbal, and Mazhar Guftar
