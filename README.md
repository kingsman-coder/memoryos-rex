# MemoryOS — AI Memory Layer & Smart Compressing SaaS Platform

Persistent context, 90% token reduction, and multi-agent synergy for autonomous AI agents. MemoryOS provides a REST API to store, retrieve, and compress memories for AI applications.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16.2.3, React 19.2.4, Tailwind CSS v4, TypeScript |
| Backend | Express.js 4.21.2, Prisma 6.5.0, Node.js 20 |
| Database | PostgreSQL 16 |
| Auth | JWT (access + refresh token rotation), bcryptjs |
| Deployment | Docker Compose, Nginx (reverse proxy + SPA) |

## Quick Start

```bash
# Clone and run
git clone <repo-url> && cd rex
docker compose up --build
```

Once running:
- **Frontend:** http://localhost:3000
- **API:** http://localhost:8000
- **Database:** localhost:5432

The database is automatically migrated and seeded on first boot.

## Default Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@memoryos.io | admin123! |
| User | alice@example.com | user1234! |
| User | bob@example.com | user1234! |

## API Documentation

Base URL: `http://localhost:8000/api`

### Health

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | No | Health check |

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Create account (email, password, name) |
| POST | `/api/auth/login` | No | Login, returns JWT + refresh token |
| GET | `/api/auth/me` | Yes | Get current user profile |
| POST | `/api/auth/refresh` | No | Rotate refresh token, get new access token |

### Projects

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/projects` | Yes | List projects (paginated, searchable) |
| GET | `/api/projects/:id` | Yes | Get project with recent memories |
| POST | `/api/projects` | Yes | Create project |
| PUT | `/api/projects/:id` | Yes | Update project |
| DELETE | `/api/projects/:id` | Yes | Delete project (cascades memories) |

### Memories

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/memories` | Yes | List memories (filter by type, tags, search) |
| GET | `/api/memories/:id` | Yes | Get single memory |
| POST | `/api/memories` | Yes | Store memory |
| PUT | `/api/memories/:id` | Yes | Update memory |
| DELETE | `/api/memories/:id` | Yes | Delete memory |

### API Keys

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/api-keys` | Yes | List API keys |
| POST | `/api/api-keys` | Yes | Generate new key (prefix: `mos_*`) |
| PUT | `/api/api-keys/:id` | Yes | Update key name/status |
| DELETE | `/api/api-keys/:id` | Yes | Revoke key |

### Analytics

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/analytics/overview` | Yes | Dashboard overview stats |
| GET | `/api/analytics/usage` | Yes | Usage records (filter by date, type, project) |
| GET | `/api/analytics/usage/summary` | Yes | Usage grouped by type |

### Settings

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/settings` | Yes | Get user settings |
| PUT | `/api/settings` | Yes | Update preferences |
| PUT | `/api/settings/profile` | Yes | Update name/avatar |
| PUT | `/api/settings/password` | Yes | Change password |

### Onboarding

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/onboarding` | Yes | Get onboarding state |
| PUT | `/api/onboarding` | Yes | Update onboarding step |
| POST | `/api/onboarding/complete` | Yes | Mark onboarding complete |

### Plans (Public)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/plans` | No | List pricing plans |
| GET | `/api/plans/:id` | No | Get plan details |
| POST | `/api/plans` | Admin | Create plan |
| PUT | `/api/plans/:id` | Admin | Update plan |
| DELETE | `/api/plans/:id` | Admin | Delete plan |

### Docs (Public)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/docs` | No | List documentation articles |
| GET | `/api/docs/:slug` | No | Get article by slug |
| POST | `/api/docs` | Admin | Create article |
| PUT | `/api/docs/:id` | Admin | Update article |
| DELETE | `/api/docs/:id` | Admin | Delete article |

### Content (Public)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/content` | No | List content blocks |
| GET | `/api/content/:id` | No | Get content block |
| POST | `/api/content` | Admin | Create content block |
| PUT | `/api/content/:id` | Admin | Update content block |
| DELETE | `/api/content/:id` | Admin | Delete content block |

### Admin

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/admin/stats` | Admin | System-wide statistics |
| GET | `/api/admin/users` | Admin | List all users |
| GET | `/api/admin/users/:id` | Admin | Get user details |
| PUT | `/api/admin/users/:id` | Admin | Update user role |
| DELETE | `/api/admin/users/:id` | Admin | Delete user |

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Frontend   │────▶│   Nginx     │────▶│   Express   │
│  Next.js 16  │     │  Port 3000  │     │  Port 8000  │
│  Static SPA  │     │  /api proxy │     │  REST API   │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
                                        ┌──────▼──────┐
                                        │ PostgreSQL  │
                                        │   Port 5432 │
                                        │  Prisma ORM │
                                        └─────────────┘
```

## Development

```bash
# Backend only (requires local PostgreSQL)
cd backend
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev

# Frontend only
cd frontend
npm install
npm run dev
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| DATABASE_URL | postgresql://memoryos:memoryos@db:5432/memoryos | PostgreSQL connection string |
| JWT_SECRET | change-me-to-a-secure-random-string | Access token signing secret |
| JWT_REFRESH_SECRET | change-me-to-another-secure-random-string | Refresh token signing secret |
| JWT_EXPIRES_IN | 15m | Access token TTL |
| JWT_REFRESH_EXPIRES_IN | 7d | Refresh token TTL |
| PORT | 8000 | Backend server port |
| NODE_ENV | production | Environment mode |

## License

MIT
