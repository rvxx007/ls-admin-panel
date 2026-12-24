# Luvantaz Solutions · Trainee Portal (Next.js + PostgreSQL)

Strictly typed Next.js 15 (App Router) migration of the Luvantaz Solutions Google Apps Script Trainee Portal, featuring:
- **TypeScript strict mode** (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Server-side Backend** (API Route Handlers + Prisma ORM with **PostgreSQL**)
- **Secure Authentication** (`bcryptjs` password hashing + `jose` HttpOnly JWT cookies)
- **Resend Email Setup** (batch HR emails, 6-digit password reset codes, daily reminder digest)
- **Zod validation** on every API request

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Update `DATABASE_URL` with your PostgreSQL connection string, plus `AUTH_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `REMINDER_EMAIL`.

3. **Push schema to PostgreSQL & seed starter users:**
   ```bash
   npm run db:push
   npm run db:seed
   ```
   Starter accounts:
   - `admin` / `Admin@123` (admin)
   - `user1` / `User1@123` (user)
   - `user2` / `User2@123` (user)

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Production Notes
- For production migrations, use `npx prisma migrate dev --name init` locally and `npx prisma migrate deploy` in deployment.
- Verify your sending domain in **Resend** and update `RESEND_FROM_EMAIL`.
