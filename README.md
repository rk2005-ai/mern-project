# Library Management System

Full-stack library management app with a React + Vite frontend and an Express + Prisma backend.

## Stack

- Frontend: React 19, Vite, Tailwind CSS, Axios, React Router
- Backend: Express 5, Prisma 7, JWT auth, Multer uploads, Zod validation
- Database: SQLite

## Features

- User registration and login
- JWT-protected API
- Role-based access for `ADMIN` and `USER`
- Book catalog management
- Book issue and return flows
- Overdue fine calculation
- User management for admins
- Dashboard summary stats
- Local cover image uploads

## Project Structure

```text
E:\forntend
|- src/                     Frontend app
|- server/
|  |- prisma/              Prisma schema, migrations, seed script
|  |- src/                 Express app source
|  \- uploads/             Uploaded cover images
|- dev.db                  SQLite database file
|- prisma.config.ts        Prisma 7 config
|- package.json
\- .env
```

## Getting Started

### 1. Install dependencies

```powershell
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and update values if needed.

Current local defaults:

```env
PORT=8080
JWT_SECRET=development-library-secret
JWT_EXPIRES_IN=7d
FINE_PER_DAY=10
DATABASE_URL="file:./dev.db"
VITE_API_BASE_URL=/api/v1
VITE_ASSET_BASE_URL=
```

### 3. Create the database and seed demo data

```powershell
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 4. Start the app

```powershell
npm run dev
```

This starts:

- Frontend on `http://localhost:5173`
- Backend on `http://localhost:8080`

The Vite dev server proxies `/api` and `/uploads` to the Express server.

## Scripts

- `npm run dev`: Start frontend and backend together
- `npm run dev:client`: Start only the Vite frontend
- `npm run dev:server`: Start only the Express backend
- `npm run start`: Start the backend without watch mode
- `npm run build`: Build the frontend for production
- `npm run preview`: Preview the built frontend
- `npm run db:generate`: Generate Prisma client
- `npm run db:migrate`: Create/apply Prisma migrations
- `npm run db:seed`: Seed demo data

## Default Seed Accounts

- Admin: `admin@library.com` / `admin12345`
- Member: `anika@library.com` / `member12345`
- Member: `rohan@library.com` / `member12345`

## Where Data Is Stored

- Main application data: [dev.db](E:/forntend/dev.db)
- Uploaded book covers: [server/uploads/books](E:/forntend/server/uploads/books)
- Prisma schema: [server/prisma/schema.prisma](E:/forntend/server/prisma/schema.prisma)
- Seed data: [server/prisma/seed.js](E:/forntend/server/prisma/seed.js)

## Auth Model

- `POST /api/v1/auth/register` creates a `USER` account and returns a JWT
- `POST /api/v1/auth/login` returns a JWT for valid credentials
- `GET /api/v1/auth/me` returns the current logged-in user
- Protected routes require `Authorization: Bearer <token>`

## API Response Format

Successful responses:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

Error responses:

```json
{
  "success": false,
  "message": "Human readable error",
  "errors": []
}
```

## API Reference

### Health

- `GET /health`

### Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`

### Books

- `GET /api/v1/books`
- `GET /api/v1/books/:bookId`
- `POST /api/v1/books`
- `PATCH /api/v1/books/:bookId`
- `DELETE /api/v1/books/:bookId`
- `POST /api/v1/books/:bookId/cover`

### Issues

- `GET /api/v1/issues`
- `GET /api/v1/issues/me`
- `POST /api/v1/issues`
- `POST /api/v1/issues/:issueId/return`

### Users

- `GET /api/v1/users`
- `GET /api/v1/users/:userId/history`
- `PATCH /api/v1/users/:userId`

### Dashboard

- `GET /api/v1/dashboard/summary`

## Authorization Rules

- Public:
  - Register
  - Login
- Any authenticated user:
  - View own profile
  - View books
  - View own issue history
  - View dashboard summary
- Admin only:
  - Create/update/delete books
  - Upload book covers
  - Issue and return books
  - View all issues
  - View and update users

## Core Business Rules

- Duplicate emails are rejected
- Duplicate ISBN values are rejected
- Inactive users cannot log in
- Inactive users cannot receive newly issued books
- Issuing a book decreases `availableCopies`
- Returning a book increases `availableCopies`
- Books with borrowing history cannot be deleted
- Fine rule: `INR 10` per overdue day

## Pagination

List endpoints use query params like:

```text
page=0&size=10&sortBy=createdAt&sortDirection=desc
```

Paginated responses return:

- `meta.page`
- `meta.size`
- `meta.totalItems`
- `meta.totalPages`

The frontend maps this into the existing `content`, `page`, `totalPages`, and `totalElements` shape.

## Important Files

- Frontend API client: [src/api/client.js](E:/forntend/src/api/client.js)
- Express app: [server/src/app.js](E:/forntend/server/src/app.js)
- Route registration: [server/src/routes/index.js](E:/forntend/server/src/routes/index.js)
- Prisma client setup: [server/src/db/prisma.js](E:/forntend/server/src/db/prisma.js)
- Auth middleware: [server/src/middleware/auth.js](E:/forntend/server/src/middleware/auth.js)
- Validation middleware: [server/src/middleware/validate.js](E:/forntend/server/src/middleware/validate.js)

## Notes

- This project uses Prisma 7 with `prisma.config.ts`.
- The SQLite runtime connection is handled through `@prisma/adapter-better-sqlite3`.
- `VITE_ASSET_BASE_URL` can stay empty in local development because uploaded assets are served from the same app origin through Vite proxying.
