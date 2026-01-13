const express = require("express");
const mysql = require("mysql2");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Aiven Cloud Database Connection
const db = mysql.createConnection({
  host: "mysql-1431d3b-hasnprivx-3d4e.f.aivencloud.com",
  port: 16101,
  user: "avnadmin",
  password: "AVNS_zkJt8TeLz4PyQFgsNzN", 
  database: "defaultdb",
  ssl: { rejectUnauthorized: false }
});

db.connect(err => {
  if (err) {
    console.error("❌ Database Connection Failed: " + err.message);
    return;
  }
  console.log("✅ Aiven Cloud MySQL Connected Successfully!");
});

/* --- API ROUTES --- */

// 1. Get Courses for dropdown
app.get("/api/courses", (req, res) => {
  db.query("SELECT * FROM courses", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// 2. Add Student
app.post("/api/students", (req, res) => {
  const { studentId, name, email, courseId } = req.body;
  const sql = "INSERT INTO students (student_id, name, email, course_id) VALUES (?, ?, ?, ?)";
  db.query(sql, [studentId, name, email, courseId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Student added successfully" });
  });
});

// 3. Get Students (Modified for Attendance Page)
app.get("/api/students", (req, res) => {
  const sql = `
    SELECT s.id, s.student_id, s.name, s.email, c.code AS course
    FROM students s
    JOIN courses c ON s.course_id = c.id
  `;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// 4. Save Attendance
app.post("/api/attendance", (req, res) => {
  const { date, records } = req.body;
  if (!records || records.length === 0) return res.status(400).json({ error: "No records provided" });
  const values = records.map(r => [r.studentId, date, r.status]);
  const sql = "INSERT INTO attendance (student_id, date, status) VALUES ?";
  db.query(sql, [values], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Attendance saved successfully" });
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});