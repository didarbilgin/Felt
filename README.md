# FELT Web Platform

FELT Web Platform is the official website and content management system of FELT. The platform provides public-facing pages, an administration panel, content management capabilities, application workflows, and communication tools in a single system.

## Features

- Public website
- Admin panel
- CMS-driven page management
- About page management
- Programs management
- Events management
- Blog management
- Research & publications management
- Application tracking
- Contact message management
- Newsletter subscriptions
- PostgreSQL database
- Alembic migrations
- Docker-based deployment

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Playwright

### Backend

- FastAPI
- SQLAlchemy
- Alembic
- PostgreSQL
- JWT Authentication

## Installation

Clone the repository:

```bash
git clone https://github.com/didarbilgin/Felt.git
cd Felt
```

Create your environment configuration:

```bash
cp backend/.env.example backend/.env
cp .env.example .env
```

Update the `.env` files according to your environment.

### Google Analytics 4 (GA4)

Public pages are tracked in GA4. Admin routes (`/admin/*`) are excluded.

1. Open [Google Analytics](https://analytics.google.com/) and select your GA4 property (or create one).
2. Go to **Admin → Data streams → Web** and copy the **Measurement ID** (format `G-XXXXXXXXXX`).
3. Add it to the project root `.env` file:

```env
VITE_GA_MEASUREMENT_ID=G-SRG90586DF
```

4. Restart the dev server or rebuild for production:

```bash
npm run dev
# or
npm run build
```

Vite only exposes client env vars prefixed with `VITE_`. The built-in admin **Analitik** page keeps lightweight first-party stats; use GA4 as the primary analytics dashboard.

### API URL (frontend)

By default the frontend calls same-origin `/api/...` paths (no hardcoded host). This works when your reverse proxy forwards `/api` to the FastAPI backend.

For local development, `npm run dev` proxies `/api` to `http://127.0.0.1:8000` via Vite.

To point at a different API host (optional), set in the project root `.env`:

```env
VITE_API_URL=https://api.example.com
```

## Running with Docker

Start all services:

```bash
docker compose up -d --build
```

The web container builds the frontend and serves `dist` with Nginx on port
18080. It forwards `/api/` to the API container and supports direct navigation
to React Router routes. Keep the public reverse proxy pointed at port 18080;
do not run the Vite development server for the production domain.

`VITE_API_URL` and `VITE_GA_MEASUREMENT_ID` are supplied at build time from the
root `.env`. Rebuild the web image after changing them.

Run database migrations (required after pull — includes `page_views` for admin analytics):

```bash
docker compose exec api python -m alembic upgrade head
```

If **Admin → Analitik** returns HTTP 500, check that migrations reached `a7b8c9d0e1f2` (`page_views` table).

Seed the database with initial content:

```bash
docker compose exec api python seed.py
```

## Development

Install frontend dependencies and start the development server:

```bash
npm install
npm run dev
```

## Database Migrations

Create a new migration:

```bash
cd backend
alembic revision --autogenerate -m "migration message"
```

Apply migrations:

```bash
alembic upgrade head
```

Or inside Docker:

```bash
docker compose exec api python -m alembic upgrade head
```

## Seed System

The project includes an idempotent seed system for fresh installations.

The seed process may create:

- Default admin user
- CMS pages and sections
- About page content
- Sample program
- Sample event
- Sample blog post
- Sample research/publication entry

Run the seed process:

```bash
docker compose exec api python seed.py
```

Running the command multiple times will not create duplicate records.

## Testing

Build the frontend:

```bash
npm run build
```

Run end-to-end tests:

```bash
npm run test:e2e:install
npm run test:e2e
```

Tests cover Chromium, desktop WebKit, and mobile Safari emulation. Startup
regression tests also check missing `crypto.randomUUID` and denied browser
storage. These tests use a production build served by Vite preview; production
Docker deployments use Nginx.

Run lint checks:

```bash
npm run lint
```

## Deployment

Update the server:

```bash
git pull origin main
```

Rebuild services:

```bash
docker compose up -d --build
```

Apply migrations:

```bash
docker compose exec api python -m alembic upgrade head
```

Run seeds if required:

```bash
docker compose exec api python seed.py
```


## Production Domain

`felthk.com`

## License

Developed for FELT.
