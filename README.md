# Student Enrollment System (SES)

A minimal full-stack Student Enrollment System built with **Express + Prisma + MySQL** and **React + Vite + Tailwind**.

## Features
- JWT auth (access + refresh) with role-based access (Admin, Registrar, Instructor, Student)
- Academic setup: semesters, courses with prerequisites, sections with schedules
- Enrollment workflow with prerequisite, time-conflict, capacity, credit-limit, and period checks
- Instructor grade submission & finalization
- Student self-service catalog, enrollment, schedule, and transcript views
- Audit-friendly seeds for quick demos

## Directory Layout
- `backend/` – Express API, Prisma schema/migrations, seed data
- `frontend/` – Vite + React UI
- `docker-compose.yml` – MySQL plus optional app containers

## Getting Started
### Prerequisites
- Node.js 20+
- Docker (for MySQL)
- npm

### Environment
Copy the sample env files and adjust if needed:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### Run MySQL via Docker
```bash
docker compose up -d mysql
```

### Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Database Migrations & Seed
```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed
```

### Run the Backend
```bash
npm run dev
```
Backend runs on `http://localhost:4000`.

### Run the Frontend
```bash
cd ../frontend
npm run dev -- --host
```
Frontend runs on `http://localhost:5173`.

## Default Accounts
| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@ses.test | password |
| Registrar | registrar@ses.test | password |
| Instructor | instructor1@ses.test | password |
| Instructor | instructor2@ses.test | password |
| Student | student1@ses.test | password |

Additional students: `student2@ses.test` … `student5@ses.test` (password: `password`).

## API Highlights
- `POST /api/auth/login` – login and receive tokens
- `POST /api/auth/refresh` – refresh access token
- CRUD endpoints for users, students, instructors, semesters, courses, sections
- `POST /api/enrollments` – student enroll (enforces business rules)
- `POST /api/enrollments/:id/drop` – drop
- `GET /api/catalog/sections` – student catalog view
- `POST /api/instructor/sections/:id/grades` – submit grades

## Tests
Basic unit coverage for time-conflict helper lives in `backend/src/tests/enrollmentService.test.ts`. Run with `npm test` inside `backend`.

## Notes
- Sample seed data creates semesters, courses with prerequisites, sections with schedules, and initial enrollment + grade for quick GPA demos.
- Docker service definitions for backend/frontend keep install/build steps guarded with `|| true` to allow offline image creation; run `npm install` locally for full builds.
