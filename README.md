<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./apps/frontend/public/apple-touch-icon.png">
    <img src="./apps/frontend/public/logo.png" width="104" height="104" alt="euaki">
  </picture>
</p>

<h1 align="center">euaki</h1>

<p align="center">
  <strong>Find yourself in the crowd.</strong><br>
  Choose an event and take a selfie to find your photos. No account required.
</p>

<p align="center">
  <a href="#local-development">Quick start</a> ·
  <a href="./apps/frontend/README.md">Frontend</a> ·
  <a href="./apps/backend/README.md">Backend</a> ·
  <a href="./AGENTS.md">Architecture decisions</a>
</p>

## How it works

| Experience | Where | What you can do |
| --- | --- | --- |
| Event directory | [Business Hub](http://localhost:3000/app) | Browse brands and discover published events. |
| Photo search | A brand’s subdomain | Open an album, search by selfie and review matching photos. |
| Organizer panel | `/painel` on a brand’s subdomain | Sign in with Google or email and password to manage events, connect Google Drive and customize branding. |

Each brand has its own subdomain and visual identity. PostgreSQL row-level security isolates tenant data, and `pgvector` matches selfies against faces in the selected event. Organizers can index public Drive folders by link or connect Drive through OAuth for private folders.

## Structure

```text
face-match/
├── AGENTS.md        # Business rules, ADRs, client catalog & governance
├── apps/
│   ├── backend/     # FastAPI + Celery + Redis + PostgreSQL RLS & pgvector
│   └── frontend/    # React 19 + Vite 6 + Tailwind v4 (host-aware multi-tenant UI)
├── docs/            # Calibration docs and implementation plans
└── Makefile
```

## Local Development

### 1. Environment Variables
Copy `.env.example`, `apps/backend/.env.example`, and `apps/frontend/.env.example` into their respective `.env.local` files:
- Point `apps/backend/.env.local`'s `DATABASE_URL` to a least-privilege PostgreSQL runtime role (no `SUPERUSER`, `BYPASSRLS` or `CREATEROLE`, not the owner of the database, schema `public` or tables, created with SQL as described in `AGENTS.md` section 3); the API and worker refuse to start otherwise. Keep the owner URL in `DATABASE_ADMIN_URL`.
- Keep `SESSION_COOKIE_SECURE=false` only in local HTTP `*.localhost` development (`true` in production HTTPS).
- Set `HUB_HOSTS=["localhost","127.0.0.1"]` and `APP_BASE_DOMAIN=localhost`.

### 2. Database Setup (Owner Role)
```bash
cd apps/backend
DATABASE_URL=<owner-url> venv/bin/python -m app.db.migrate
DATABASE_URL=<owner-url> venv/bin/python -m app.db.provision_context app_runtime
DATABASE_ADMIN_URL=<owner-url> SEED_OWNER_EMAIL=owner@example.com SEED_OWNER_PASSWORD=<password> venv/bin/python -m scripts.seed_initial_clients
```

### 3. Run Locally
```bash
make dev
```
- Landing → `http://localhost:3000`
- Business Hub → `http://localhost:3000/app`
- Siqui → `http://siqui.localhost:3000` (Panel: `/painel`)
- AnyClub → `http://anyclub.localhost:3000` (Panel: `/painel`)
- Apogee → `http://apogee.localhost:3000` (Panel: `/painel`)
- Backend API → `http://localhost:8000`
