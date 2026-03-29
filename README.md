# Admission Management CRM

A full-stack web application for managing college admissions — built with React, Node.js, and MongoDB.

---

## Tech Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | React 18, Vite, Ant Design, React Query |
| Backend  | Node.js, Express, Mongoose              |
| Database | MongoDB (local)                         |
| Auth     | JWT (jsonwebtoken + bcryptjs)           |

---

## Features

- **Master Setup** — Institution → Campus → Department → Program hierarchy
- **Seat Matrix & Quota** — KCET / COMEDK / Management quotas with intake validation (sum of quota seats must equal total intake)
- **Applicant Management** — Create applicants, track document checklist (Pending / Submitted / Verified)
- **Seat Allocation** — Atomic quota-checked allocation using MongoDB `arrayFilters`; returns 409 when quota is full
- **Admission Flow** — Government flow (allotment number) and Management flow
- **Admission Confirmation** — Generated only after fee is marked paid; admission number is unique and immutable
- **Role-based Access** — Admin / Admission Officer / Management (view-only) via JWT middleware
- **Dashboard** — Real-time intake vs admitted, quota fill rates, pending documents and fees

---

## Prerequisites

- Node.js 18+
- MongoDB running locally on default port `27017`
- npm

---

## Setup Instructions

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/admission-crm.git
cd admission-crm
```

### 2. Backend setup
```bash
cd server
npm install
```

Create a `.env` file inside `server/`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/admission_crm
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
```

### 3. Seed the database
```bash
npm run seed
```

This creates sample institutions, campuses, departments, programs, and 3 user accounts.

### 4. Start the backend
```bash
npm run dev
```

Server runs at `http://localhost:5000`

### 5. Frontend setup
```bash
cd ../client
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## Demo Credentials

| Role       | Email                  | Password       |
|------------|------------------------|----------------|
| Admin      | admin@crm.com          | admin123       |
| Officer    | officer@crm.com        | officer123     |
| Management | management@crm.com     | management123  |

---

## Project Structure
```
admission-crm/
├── server/
│   ├── config/          # DB connection, seed script
│   ├── middleware/       # JWT auth, role guard
│   ├── models/          # Mongoose schemas (7 models)
│   ├── controllers/     # Business logic
│   ├── routes/          # Express routers
│   └── index.js
├── client/
│   ├── src/
│   │   ├── api/         # Axios instance with interceptors
│   │   ├── context/     # AuthContext (JWT storage)
│   │   ├── routes/      # ProtectedRoute guard
│   │   ├── components/  # AppLayout (sidebar + header)
│   │   └── pages/       # LoginPage, Dashboard, Masters,
│   │                    # Programs, Applicants, Admissions
└── README.md
```

---

## Key Technical Decisions

### Atomic seat allocation
Seat allocation uses MongoDB `arrayFilters` with `$inc` for an atomic quota increment — preventing double-allocation without requiring replica set transactions (which are unavailable on standalone MongoDB):
```js
await Program.findByIdAndUpdate(
  programId,
  { $inc: { 'quotas.$[quota].filled': 1 } },
  { arrayFilters: [{ 'quota.type': quotaType }] }
);
```

### Admission number immutability
A Mongoose `pre('findOneAndUpdate')` hook throws if any update attempts to modify `admissionNumber` after it has been set — enforced at the model layer, not just the controller.

### Role-based access
Three roles enforced via Express middleware on every protected route:
- `admin` — full access including master setup
- `officer` — applicant and admission management
- `management` — dashboard view only

---

## AI Assistance Disclosure

This project was built with AI assistance from **Claude (Anthropic)** — specifically Claude Sonnet 4.5 via claude.ai.

**What was AI-assisted:**
- Initial project scaffold and folder structure
- Boilerplate for Express routes and Mongoose model definitions
- React component structure and Ant Design layout patterns
- README draft

**What I wrote / debugged / decided independently:**
- Identified and fixed the `$expr` inside `$elemMatch` MongoDB error — switched to application-layer quota validation + `arrayFilters`
- Migrated Mongoose hooks from callback-style to promise-based (Mongoose v6+ pattern)
- Migrated React Query v4 syntax to v5 object-form `useQuery`
- Fixed deprecated Ant Design `message` API — switched to `App.useApp()` pattern
- Replaced deprecated `{ new: true }` with `{ returnDocument: 'after' }` across controllers
- Removed MongoDB transaction code (not supported on standalone instance) and validated the atomic alternative
- All architectural decisions (JWT over session, `arrayFilters` over transactions, role middleware design)

I am able to explain every line of this codebase including the bugs I fixed and the reasoning behind each decision.

---

## API Reference

| Method | Endpoint                     | Role          | Description                     |
|--------|------------------------------|---------------|---------------------------------|
| POST   | /api/auth/login              | Public        | Login, returns JWT              |
| GET    | /api/masters/institutions    | All           | List institutions               |
| POST   | /api/masters/institutions    | Admin         | Create institution              |
| GET    | /api/programs                | All           | List programs with quota status |
| POST   | /api/programs                | Admin         | Create program                  |
| GET    | /api/applicants              | All           | List applicants (filterable)    |
| POST   | /api/applicants              | Officer/Admin | Create applicant                |
| PATCH  | /api/applicants/:id/documents| Officer/Admin | Update document statuses        |
| POST   | /api/admissions              | Officer/Admin | Allocate seat (quota-checked)   |
| PATCH  | /api/admissions/:id/fee      | Officer/Admin | Mark fee paid                   |
| PATCH  | /api/admissions/:id/confirm  | Officer/Admin | Confirm + generate admission no.|
| GET    | /api/dashboard               | All           | Aggregated stats                |