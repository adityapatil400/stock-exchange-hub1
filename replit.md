# StockEZ - Stock Trading Platform

## Overview

A full-stack MERN-inspired stock trading platform built with React + Vite (frontend), Express (backend), and PostgreSQL + Drizzle ORM (database).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/web) with Recharts, Framer Motion, TailwindCSS
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (zod/v4), drizzle-zod
- **API codegen**: Orval (from OpenAPI spec)
- **Auth**: JWT (jsonwebtoken + bcryptjs)

## Demo Accounts

- **Admin**: admin@stockez.com / admin123
- **User**: john@example.com / user123
- **User**: jane@example.com / user123

## Features

- User registration and login (JWT auth)
- Browse 20 real stocks with 365 days of price history
- Buy and sell stocks with real balance tracking
- Portfolio management with gain/loss calculation
- Watchlist for tracking favorite stocks
- Dashboard with charts and portfolio summary
- Transaction history
- Admin panel (user management, stock CRUD, platform stats)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (auth, stocks, portfolio, transactions, watchlist, admin)
│   └── web/                # React + Vite frontend (all pages)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── users.ts
│           ├── stocks.ts
│           ├── transactions.ts
│           ├── portfolio.ts
│           ├── watchlist.ts
│           └── price_history.ts
└── scripts/
    └── src/seed.ts         # Database seed script
```

## API Routes

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user (auth required)
- `GET /api/stocks` - List all stocks (search/sector filter)
- `GET /api/stocks/:symbol` - Get stock detail (auth required)
- `GET /api/stocks/:symbol/history` - Get price history
- `GET /api/portfolio` - Get user portfolio (auth required)
- `GET /api/portfolio/summary` - Portfolio summary (auth required)
- `GET /api/transactions` - Transaction history (auth required)
- `POST /api/transactions` - Buy/sell stock (auth required)
- `GET /api/watchlist` - Get watchlist (auth required)
- `POST /api/watchlist` - Add to watchlist (auth required)
- `DELETE /api/watchlist/:symbol` - Remove from watchlist (auth required)
- `GET /api/admin/users` - List users (admin only)
- `PATCH /api/admin/users/:id` - Update user (admin only)
- `DELETE /api/admin/users/:id` - Delete user (admin only)
- `POST /api/admin/stocks` - Create stock (admin only)
- `PATCH /api/admin/stocks/:symbol` - Update stock (admin only)
- `DELETE /api/admin/stocks/:symbol` - Delete stock (admin only)
- `GET /api/admin/stats` - Platform stats (admin only)

## Seeding

Run `pnpm --filter @workspace/scripts run seed` to seed the database with 20 stocks and demo users.

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push schema changes to database
- `pnpm --filter @workspace/scripts run seed` — seed initial data
