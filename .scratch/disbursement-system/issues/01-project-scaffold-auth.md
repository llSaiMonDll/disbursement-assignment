# 01 — Project Scaffold & Authentication

**What to build:** Initialize the Next.js project with Prisma and SQLite. Implement a simple username/password authentication system (JWT) that allows users to log in and distinguishes between roles (Requester, Manager, Finance, Admin).

**Blocked by:** None — can start immediately

**Status:** ready-for-agent

- [ ] Initialize Next.js app with TypeScript and Tailwind CSS
- [ ] Set up Prisma with SQLite and define the `User` model
- [ ] Create a seed script to populate default users for each role
- [ ] Implement `/api/auth/login` endpoint (JWT generation)
- [ ] Create a Login page and protect routes using middleware
- [ ] Verify: A user can log in and see a "Welcome" dashboard placeholder
