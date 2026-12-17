# Sandeep Sanitary

Premium Next.js website for Sandeep Sanitary, Ichak More, Hazaribagh.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Admin login is available at `/admin/login`.

The owner account identifier is `sandeepkr93276@gmail.com`. Set `ADMIN_PASSWORD` and `SESSION_SECRET` in `.env.local` for local login; rotate both values before deployment and keep environment variables outside version control.

## Production checklist

- Local development uses SQLite at `data/sandeep-sanitary.db`. Set `SQLITE_DB_PATH` only when you need a different local path.
- For Vercel, create a Turso database and set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. The first runtime request creates the schema and imports `data/seed-catalog.json`; later product and order changes persist in Turso.
- Connect Vercel Blob and set `BLOB_READ_WRITE_TOKEN` for persistent image uploads. Local development stores uploads in `public/uploads`.
- Set `NEXT_PUBLIC_SITE_URL`, `OWNER_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` in Vercel. `OWNER_EMAIL` defaults to `sandeepkr93276@gmail.com`; `VERCEL_URL` supplies a preview origin when `NEXT_PUBLIC_SITE_URL` is unset.
- Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM` to send owner notifications for new orders, enquiries, reviews and order status changes.
- Replace the sample catalogue entries with verified inventory, prices, brands, stock and photography through `/admin`.
- Upload genuine shop, owner and customer-project photographs only with permission.
- Add rate limiting, spam protection and managed backups before accepting public traffic.

`vercel.json` selects the Next.js framework and the Mumbai function region. Turso and Blob credentials are not included in the repository; add them in Vercel Project Settings before using the hosted admin or order flows.
