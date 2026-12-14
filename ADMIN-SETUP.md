# Administrator setup checklist

Before using this platform with real customers:

- [ ] Create the D1 database and update `database_id` in `wrangler.jsonc`.
- [ ] Apply `migrations/0001_initial.sql`.
- [ ] Deploy the Worker and verify `/api/health`.
- [ ] Add `ticketing.adcypherbyte.com` as a Worker custom domain.
- [ ] Create a Cloudflare Access application for the administrator area.
- [ ] Restrict access to named administrator identities.
- [ ] Test that unauthenticated requests to `GET /api/tickets` and `PATCH /api/tickets/:ticketNumber` are rejected.
- [ ] Add verified customer authentication before exposing private ticket history.
- [ ] Configure R2 (or another private object store) for screenshot uploads before enabling image analysis.
- [ ] Connect an image-capable AI model only after choosing and testing the model, permissions, data-retention settings, and cost limits.
- [ ] Add rate limiting, abuse protection, audit logging, retention rules, backups, and privacy notices.
- [ ] Do not collect passwords, MFA codes, payment card data, or unnecessary sensitive information in ticket descriptions or screenshots.
