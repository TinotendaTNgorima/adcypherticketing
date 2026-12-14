# AdCypherTicketing

AI-assisted IT support and ticket management, built for Cloudflare Workers + D1.

## Included in this starter release

- Responsive white, black and grey customer portal.
- Jane chatbot interface and branded mascot.
- Rule-based initial text triage and suggested troubleshooting checks.
- Ticket submission stored in Cloudflare D1.
- Administrator ticket-list and status-update API routes protected by the Cloudflare Access identity header.
- Cloudflare Worker static asset hosting.

## Important current limitations

This is the first deployable foundation, not the finished enterprise platform.

- Screenshot files are not uploaded or stored yet; only the selected filename is recorded.
- Image understanding and a generative AI model are not connected yet.
- Customer login, verified ticket tracking, email notifications, technician roles, audit logs, and production security hardening are future implementation steps.
- The initial Jane suggestions are rule-based triage, not a confirmed diagnosis.
- Protect the admin application with Cloudflare Access before using the administrator APIs.

## 1. Create the D1 database

In Cloudflare Dashboard, open **Workers & Pages → D1 SQL Database → Create**.
Create a database named `adcypherticketing-db`.

Copy the database ID into `wrangler.jsonc`, replacing:
`REPLACE_WITH_YOUR_D1_DATABASE_ID`

## 2. Apply the database migration

Install Node.js, then from this project folder run:

```bash
npm install
npx wrangler login
npm run db:migrate:remote
```

## 3. Deploy

```bash
npm run deploy
```

Cloudflare will provide a `workers.dev` URL after deployment.

## 4. Connect the subdomain

In Cloudflare, open the deployed Worker → **Settings / Domains & Routes** → **Add** → **Custom Domain**.
Enter:

`ticketing.adcypherbyte.com`

Cloudflare will configure the DNS record for the Worker. Do not manually create a guessed A record.

## 5. Protect administration

Create a Cloudflare Access application for the administrator interface and API routes. Allow only authorized administrator email addresses. The Worker checks the `Cf-Access-Authenticated-User-Email` header for ticket-list and status-update API routes. Do not rely on a client-side hidden button as security.

## API routes

- `GET /api/health` — service health.
- `POST /api/diagnose` — initial rule-based text triage.
- `POST /api/tickets` — create a ticket.
- `GET /api/tickets` — list tickets; requires Cloudflare Access identity.
- `PATCH /api/tickets/:ticketNumber` — update status; requires Cloudflare Access identity.

## Project structure

```text
adcypherticketing/
├── migrations/
│   └── 0001_initial.sql
├── public/
│   ├── assets/
│   │   └── jane.png
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── src/
│   └── index.js
├── .gitignore
├── package.json
└── wrangler.jsonc
```
