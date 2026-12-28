# ToolDrop

Live tracker of verified power tool deals, battery bundles, and free-tool promos, plus a weekly Thursday newsletter.

Site: [https://gettooldrop.com](https://gettooldrop.com)

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- Postgres via `pg` (`DATABASE_URL` or `POSTGRES_URL`)
- Resend for newsletter contacts and sponsor inquiry email

## Local setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

If `DATABASE_URL` / `POSTGRES_URL` is unset, the home and sponsor pages fall back to `data/seed-deals.json`.

## Environment

See `.env.example` for `DATABASE_URL`, `ADMIN_TOKEN`, `RESEND_API_KEY`, `RESEND_SEGMENT_ID`, `OWNER_EMAIL`, `BOT_EMAIL`, and `NEXT_PUBLIC_SITE_URL`.

Admin APIs require `Authorization: Bearer <ADMIN_TOKEN>`.

## Scripts

- `npm run dev` — local development
- `npm run build` — production build
- `npm start` — serve the production build
