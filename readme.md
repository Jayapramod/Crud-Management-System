# 🎓 Student Management System — Fullstack

A complete fullstack CRUD application built with:
- **Frontend:** Plain HTML, CSS, JavaScript
- **Backend:** Node.js + Express.js
- **Database:** SQLite (via sql.js — no native dependencies!)

---

## 📁 Project Structure

```
sms/
├── backend/
│   ├── server.js        ← Express API server
│   ├── schema.sql       ← Database schema + seed data
│   ├── database.db      ← Auto-generated SQLite file
│   └── package.json
│
└── frontend/
    └── index.html       ← Full UI (served by Express)
```

---

## 🚀 How to Run

### Step 1 — Install dependencies
```bash
cd backend
npm install
```

### Step 2 — Start the server
```bash
npm start
```

### Step 3 — Open in browser
```
http://localhost:3000
```

That's it! The server:
- Serves the frontend at `/`
- Creates the SQLite database automatically
- Seeds sample data on first run

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | Get all students |
| GET | `/api/students/:id` | Get one student |
| POST | `/api/students` | Create student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |
| GET | `/api/courses` | Get all courses |
| POST | `/api/courses` | Create course |
| DELETE | `/api/courses/:id` | Delete course |
| GET | `/api/stats` | Dashboard stats |

### Query Parameters (GET /api/students)
- `?search=aryan` — search by name, roll, email
- `?course_id=1` — filter by course
- `?grade=A` — filter by grade

---

## 📊 Database Schema

```sql
students (id, name, roll_no, email, phone, course_id, year, score, address, created_at, updated_at)
courses  (id, name, code, duration, created_at)
```

---

## ✅ Features

- **CRUD** for Students and Courses
- Auto-calculated Grades (A/B/C/F)
- Live search & filter
- Dashboard stats
- Persistent SQLite storage
- REST API with proper status codes
- Seed data on first run