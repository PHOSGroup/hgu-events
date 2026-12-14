# hgu-events — public trade-show pages

`events.humblegroupusa.com` = index (upcoming + past). `<slug>.events.humblegroupusa.com` = one show.
**HGU-CORE is the source of truth**: shows, products, map pin, brochures and the publish toggle are edited in CORE
(event → *Public Page* tab). This app has no database; it reads CORE's public API (cached 60 s) and posts requests back.

- Private show data (budgets, costs, staff, tasks, suppliers, notes) never reaches this app — CORE's API returns a fixed whitelist.
- A request becomes a CORE lead tagged with the show. A sample request also creates an `SMP-` order in *Received* (not confirmed, nothing ships until approved in CORE).

## Configure
Copy `.env.example` to `.env` (server-side only). `EVENTS_PUBLIC_API_SECRET` must match the same variable in CORE (Vercel).

## Deploy on the Contabo VPS
1. **GoDaddy DNS** (humblegroupusa.com stays at GoDaddy): add `A` records `events` and `*.events` → the VPS IP.
2. On the VPS: `docker compose up -d --build` (see the note in `docker-compose.yml` if ports 80/443 are already in use).
3. In CORE: apply `drizzle/0100_event_public_pages.sql`, set `EVENTS_PUBLIC_API_SECRET`, deploy, then publish a show from its *Public Page* tab.

A new show needs no deploy and no DNS change: publishing it in CORE makes `<slug>.events.humblegroupusa.com` work, and
the certificate is issued on the first visit.

## Develop
`npm install && npm run dev` — locally use `<slug>.localhost:3000` with `EVENTS_ROOT_DOMAIN=localhost`.
`npm test` runs the pure-logic tests (host parsing, date ranges, rate limiter).
