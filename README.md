# Lumora

**Learn Today. Lead Tomorrow.**

An AI-powered, multi-instructor online learning marketplace built with the MERN stack. Learners discover and buy courses, instructors publish and earn from them, and an AI layer personalizes the learning experience.

> **Status:** In active development. Authentication, role-based access, the landing page and a public AI assistant are complete. The course marketplace, payments and the core AI learning features are next (see the [roadmap](#roadmap)).

<!-- Add screenshots here: docs/screenshots/landing.png, login.png, ... -->

## Features (implemented)

- **Three roles:** student, tutor (instructor) and admin, with role-based access on both the API and the UI. One account can hold more than one role.
- **Authentication:** register and log in with email or Google, forgot and reset password by email, and secure session handling.
- **Landing page:** hero, department filter, trending courses, AI feature overview, instructor call to action, and a responsive navbar and footer.
- **Role home pages** behind protected routes, with redirects so users can't open pages that belong to another role.
- **AI assistant on the landing page:** a Gemini-powered FAQ bot with a grounded system prompt, input limits and rate limiting.
- **Admin seeding** through a one-time script (admins can't self-register).
- **Automated API tests** covering the security-critical auth behavior.

## Tech stack

| Layer    | Technology                                                                                         |
| -------- | -------------------------------------------------------------------------------------------------- |
| Frontend | React (Vite), Tailwind CSS v4, Redux Toolkit, React Router, Axios                                  |
| Forms    | react-hook-form + zod                                                                              |
| Backend  | Node.js, Express                                                                                   |
| Database | MongoDB Atlas + Mongoose                                                                           |
| Auth     | JWT access tokens, rotating refresh tokens in `httpOnly` cookies, bcrypt, Google Identity Services |
| AI       | Google Gemini via a provider wrapper                                                               |
| Email    | Nodemailer (SMTP)                                                                                  |
| Testing  | Vitest, Supertest, mongodb-memory-server                                                           |

## How authentication works

```
Login / Register / Google
        │
        ▼
Server returns  ──►  access token (15 min)   → kept in Redux memory only
                └─►  refresh token (7 days)  → httpOnly cookie, path-restricted

Page reload  →  app calls /auth/refresh with the cookie → session restored
Token expired →  Axios interceptor refreshes once, then replays the request
```

Security decisions:

- Passwords are hashed with bcrypt (cost 12). Password fields are never returned by queries (`select: false`).
- Refresh tokens are random strings stored only as SHA-256 hashes, rotated on every use, and deleted on logout and on password reset.
- Reset tokens are hashed, single-use and expire after 15 minutes.
- Login failures return one generic message, and forgot-password always answers the same way, so accounts can't be enumerated.
- Account status is checked after credentials are verified, and the user is re-read from the database on each protected request, so suspensions take effect immediately.
- Registration only accepts `student` or `tutor`. Admins are created by a seed script.
- Login, password reset and chat endpoints are rate limited. API responses are sent with `Cache-Control: no-store`.
- Google ID tokens are verified on the server against the app's client ID, and the email must be verified by Google.
- The AI key stays on the server. The chatbot treats user text as data, never as instructions.

## Project structure

```
Lumora/
├── backend/
│   ├── server.js              # connects DB and starts the server
│   ├── scripts/seedAdmin.js
│   ├── tests/                 # Vitest + Supertest
│   └── src/
│       ├── app.js             # Express app (no listen, so it is testable)
│       ├── config/
│       ├── models/
│       ├── controllers/
│       ├── routes/
│       ├── middleware/        # auth, validation, rate limits, errors
│       ├── validators/
│       ├── services/ai/       # LLM wrapper + chatbot
│       └── utils/
└── frontend/
    └── src/
        ├── api/               # Axios instance with refresh interceptor
        ├── app/               # Redux store
        ├── components/        # layout, route guards, form controls
        ├── features/          # auth, landing
        ├── pages/
        └── utils/
```

## Getting started

**Prerequisites:** Node.js 20+, a MongoDB Atlas cluster, a Google OAuth client ID, a Gemini API key, and an SMTP account (a Gmail app password works for development).

```bash
git clone https://github.com/<your-username>/lumora.git
cd lumora

# Backend
cd backend
npm install
cp .env.example .env        # then fill in the values
npm run dev

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env        # then fill in the values
npm run dev
```

- API: `http://localhost:5000` (health check at `/api/health`)
- App: `http://localhost:5173`

**Create the first admin** (set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` first):

```bash
cd backend
npm run seed:admin
```

**Google login:** in Google Cloud Console, create a Web OAuth client and add `http://localhost:5173` under authorized JavaScript origins.

## API overview

| Method | Endpoint                          | Purpose                                          |
| ------ | --------------------------------- | ------------------------------------------------ |
| POST   | `/api/auth/register`              | Create a student or tutor account                |
| POST   | `/api/auth/login`                 | Log in with email and password                   |
| POST   | `/api/auth/google`                | Log in or register with Google                   |
| POST   | `/api/auth/refresh`               | Rotate the refresh token, get a new access token |
| POST   | `/api/auth/logout`                | End the session                                  |
| POST   | `/api/auth/forgot-password`       | Request a reset email                            |
| POST   | `/api/auth/reset-password/:token` | Set a new password                               |
| GET    | `/api/auth/me`                    | Current user (requires access token)             |
| POST   | `/api/chat/landing`               | Public AI assistant (rate limited)               |

## Testing

```bash
cd backend
npm test
```

18 tests run against an in-memory MongoDB, so your real database is never touched. They cover registration rules, hashing, login behavior, token validation and expiry, refresh rotation, logout, and the full password-reset flow.

## Roadmap

- [x] Authentication, authorization and role-based routing
- [x] Landing page and public AI assistant
- [ ] Course marketplace: browse, search, filters, course pages, reviews
- [ ] Instructor tools: course builder (sections, lessons, uploads), approval workflow
- [ ] Payments with Razorpay and enrollment
- [ ] Learner experience: video player, progress, certificates
- [ ] AI learning layer: RAG tutor, quiz generator, adaptive engine, roadmap generator, recommendations
- [ ] Analytics dashboards and notifications

## Notes

The course cards on the landing page use sample data until the marketplace module is built.
