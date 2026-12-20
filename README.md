# Canada Financial Policy Radar / 加拿大金融政策雷达

https://reg.rockyu.ca — Hono on Cloudflare Workers (free tier, no card).

Trilingual (中文 / English / Français) radar for Canadian insurance, fund,
tax, benefits and retirement policy changes. Eight categories, registered-account
topics (RRSP, TFSA, FHSA, RESP, RDSP, RRIF, LIRA/LIF, DPSP/RPP, Non-registered),
search + category/account filters, mobile-first, WeChat/OG share tags.

Every published policy answers: what changed, licence impact, business impact,
action now, effective date/deadline, status, and links the official source.
Official sources first: AMF, CIRO, Chambre, CSA, FINTRAC, CRA, Revenu Québec,
CCIR, CISRO, Canada Gazette, LégisQuébec, Finance/Budget, ESDC, Retraite Québec, LEGISinfo.

## Data flow
- `data/policies.json` — verified, published policies (JSON storage, no D1).
- GitHub Actions runs `scripts/collect.mjs` hourly: fetches official source
  pages, dedupes by hash, keyword-classifies into `data/inbox.json` as
  **unverified candidates**. Nothing auto-publishes; a human checks the
  official source before promoting a candidate into `policies.json`.
- Public repo: no secrets, no client data, ever.

## Develop / deploy
```bash
npm install
npm test
npm run dev      # wrangler dev
npm run deploy   # wrangler deploy (binds reg.rockyu.ca custom domain)
```
API: `GET /api/policies?q=&cat=&account=`, `GET /api/health`.

General information only — not personal financial, tax or legal advice.
