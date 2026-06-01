-- ============================================
--  Student Management System - Database Schema
-- ============================================

CREATE TABLE IF NOT EXISTS courses (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  name     TEXT    NOT NULL UNIQUE,
  code     TEXT    NOT NULL UNIQUE,
  duration TEXT    NOT NULL DEFAULT '3 Years',
  created_at TEXT  DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS students (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  roll_no    TEXT    NOT NULL UNIQUE,
  email      TEXT,
  phone      TEXT,
  course_id  INTEGER REFERENCES courses(id) ON DELETE SET NULL,
  year       TEXT,
  score      REAL,
  address    TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
--  Seed Data
-- ============================================

INSERT OR IGNORE INTO courses (name, code, duration) VALUES
  ('Computer Science',    'CS',  '4 Years'),
  ('Mathematics',         'MA',  '3 Years'),
  ('Physics',             'PH',  '3 Years'),
  ('Commerce',            'CO',  '3 Years'),
  ('Arts',                'AR',  '3 Years'),
  ('Biology',             'BI',  '3 Years');

INSERT OR IGNORE INTO students (name, roll_no, email, phone, course_id, year, score, address) VALUES
  ('Aryan Sharma',  'CS2024001', 'aryan@example.com',  '9876543210', 1, '2nd Year', 88, 'Delhi'),
  ('Priya Mehta',   'MA2024002', 'priya@example.com',  '9876543211', 2, '1st Year', 74, 'Mumbai'),
  ('Rahul Verma',   'PH2024003', 'rahul@example.com',  '9876543212', 3, '3rd Year', 55, 'Bangalore'),
  ('Sneha Gupta',   'CS2024004', 'sneha@example.com',  '9876543213', 1, '2nd Year', 92, 'Chennai'),
  ('Kiran Patel',   'CO2024005', 'kiran@example.com',  '9876543214', 4, '1st Year', 38, 'Ahmedabad'),
  ('Ankit Joshi',   'AR2024006', 'ankit@example.com',  '9876543215', 5, '4th Year', 67, 'Pune'),
  ('Divya Singh',   'BI2024007', 'divya@example.com',  '9876543216', 6, '2nd Year', 81, 'Jaipur');