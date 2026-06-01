// ============================================
//  server.js — Student Management System API
//  Stack: Node.js + Express + sql.js (SQLite)
// ============================================

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');
const initSqlJs = require('sql.js');

const app  = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'database.db');

app.use(cors());
app.use(express.json());

// Serve frontend from /frontend folder
app.use(express.static(path.join(__dirname, '../frontend')));

// ─── DB SETUP ────────────────────────────────
let db;

async function initDB() {
  const SQL = await initSqlJs();

  // Load existing DB file if present
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Run schema
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.run(schema);
  saveDB();
  console.log('✅ Database ready');
}

function saveDB() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// Helper: run a SELECT and return rows as objects
function query(sql, params = []) {
  const stmt   = db.prepare(sql);
  const rows   = [];
  stmt.bind(params);
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

// Helper: run INSERT / UPDATE / DELETE
function run(sql, params = []) {
  db.run(sql, params);
  saveDB();
}

// ─── STUDENT ROUTES ──────────────────────────

// GET all students (with course name joined)
app.get('/api/students', (req, res) => {
  const { search, course_id, grade } = req.query;
  let sql = `
    SELECT s.*, c.name AS course_name, c.code AS course_code
    FROM students s
    LEFT JOIN courses c ON s.course_id = c.id
    WHERE 1=1
  `;
  const params = [];

  if (search) {
    sql += ` AND (s.name LIKE ? OR s.roll_no LIKE ? OR s.email LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (course_id) {
    sql += ` AND s.course_id = ?`;
    params.push(course_id);
  }
  sql += ` ORDER BY s.id DESC`;

  let students = query(sql, params);

  // Compute grade in JS
  students = students.map(s => ({
    ...s,
    grade: s.score == null ? '—'
         : s.score >= 80 ? 'A'
         : s.score >= 60 ? 'B'
         : s.score >= 40 ? 'C' : 'F'
  }));

  if (grade) students = students.filter(s => s.grade === grade);

  res.json({ success: true, data: students, total: students.length });
});

// GET single student
app.get('/api/students/:id', (req, res) => {
  const rows = query(
    `SELECT s.*, c.name AS course_name FROM students s
     LEFT JOIN courses c ON s.course_id = c.id WHERE s.id = ?`,
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ success: false, message: 'Student not found' });
  res.json({ success: true, data: rows[0] });
});

// POST create student
app.post('/api/students', (req, res) => {
  const { name, roll_no, email, phone, course_id, year, score, address } = req.body;
  if (!name || !roll_no) return res.status(400).json({ success: false, message: 'Name and Roll No are required' });

  // Check duplicate roll
  const existing = query('SELECT id FROM students WHERE roll_no = ?', [roll_no]);
  if (existing.length) return res.status(409).json({ success: false, message: 'Roll number already exists' });

  run(
    `INSERT INTO students (name, roll_no, email, phone, course_id, year, score, address, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    [name, roll_no, email || null, phone || null, course_id || null, year || null, score ?? null, address || null]
  );

  const newId = query('SELECT last_insert_rowid() AS id')[0].id;
  const student = query('SELECT s.*, c.name AS course_name FROM students s LEFT JOIN courses c ON s.course_id = c.id WHERE s.id = ?', [newId])[0];
  res.status(201).json({ success: true, message: 'Student added', data: student });
});

// PUT update student
app.put('/api/students/:id', (req, res) => {
  const { name, roll_no, email, phone, course_id, year, score, address } = req.body;
  const { id } = req.params;

  const exists = query('SELECT id FROM students WHERE id = ?', [id]);
  if (!exists.length) return res.status(404).json({ success: false, message: 'Student not found' });

  const dup = query('SELECT id FROM students WHERE roll_no = ? AND id != ?', [roll_no, id]);
  if (dup.length) return res.status(409).json({ success: false, message: 'Roll number already taken' });

  run(
    `UPDATE students SET name=?, roll_no=?, email=?, phone=?, course_id=?, year=?, score=?, address=?, updated_at=datetime('now')
     WHERE id=?`,
    [name, roll_no, email || null, phone || null, course_id || null, year || null, score ?? null, address || null, id]
  );

  const updated = query('SELECT s.*, c.name AS course_name FROM students s LEFT JOIN courses c ON s.course_id = c.id WHERE s.id = ?', [id])[0];
  res.json({ success: true, message: 'Student updated', data: updated });
});

// DELETE student
app.delete('/api/students/:id', (req, res) => {
  const exists = query('SELECT id, name FROM students WHERE id = ?', [req.params.id]);
  if (!exists.length) return res.status(404).json({ success: false, message: 'Student not found' });
  run('DELETE FROM students WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: `${exists[0].name} deleted` });
});

// ─── COURSE ROUTES ───────────────────────────

app.get('/api/courses', (req, res) => {
  const courses = query('SELECT * FROM courses ORDER BY name');
  res.json({ success: true, data: courses });
});

app.post('/api/courses', (req, res) => {
  const { name, code, duration } = req.body;
  if (!name || !code) return res.status(400).json({ success: false, message: 'Name and Code required' });
  const dup = query('SELECT id FROM courses WHERE name = ? OR code = ?', [name, code]);
  if (dup.length) return res.status(409).json({ success: false, message: 'Course already exists' });
  run('INSERT INTO courses (name, code, duration) VALUES (?, ?, ?)', [name, code, duration || '3 Years']);
  const newId = query('SELECT last_insert_rowid() AS id')[0].id;
  res.status(201).json({ success: true, data: query('SELECT * FROM courses WHERE id = ?', [newId])[0] });
});

app.delete('/api/courses/:id', (req, res) => {
  const exists = query('SELECT id FROM courses WHERE id = ?', [req.params.id]);
  if (!exists.length) return res.status(404).json({ success: false, message: 'Course not found' });
  run('DELETE FROM courses WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Course deleted' });
});

// ─── STATS ROUTE ─────────────────────────────

app.get('/api/stats', (req, res) => {
  const total   = query('SELECT COUNT(*) AS n FROM students')[0].n;
  const avgRow  = query('SELECT AVG(score) AS avg FROM students WHERE score IS NOT NULL')[0];
  const gradeA  = query("SELECT COUNT(*) AS n FROM students WHERE score >= 80")[0].n;
  const courses = query('SELECT COUNT(*) AS n FROM courses')[0].n;
  res.json({
    success: true,
    data: {
      total,
      avg: avgRow.avg ? parseFloat(avgRow.avg).toFixed(1) : null,
      gradeA,
      courses
    }
  });
});

// ─── START ───────────────────────────────────
initDB()
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
      console.log(`📁 API: http://localhost:${PORT}/api/students`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('\n⏹️  SIGTERM received, shutting down...');
      server.close(() => process.exit(0));
    });
    process.on('SIGINT', () => {
      console.log('\n⏹️  SIGINT received, shutting down...');
      server.close(() => process.exit(0));
    });
  })
  .catch(err => {
    console.error('❌ Failed to initialize database:', err);
    process.exit(1);
  });