// Variable Definitions
const courseSelect = document.getElementById('courseSelect');
const studentsTable = document.getElementById('studentsTable');
const attendanceTable = document.getElementById('attendanceTable');

/* --- FUNCTIONS FOR INDEX.HTML --- */

async function loadCourses() {
  if (!courseSelect) return;
  const res = await fetch("/api/courses");
  const data = await res.json();
  courseSelect.innerHTML = data.map(c => `<option value="${c.id}">${c.code}</option>`).join("");
}

async function addStudent() {
  const studentId = document.getElementById('studentId').value;
  const name = document.getElementById('studentName').value;
  const email = document.getElementById('studentEmail').value;
  const courseId = courseSelect.value;

  await fetch("/api/students", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ studentId, name, email, courseId })
  });
  alert("Student Added!");
  loadStudents();
}

async function loadStudents() {
  if (!studentsTable) return;
  const res = await fetch("/api/students");
  const data = await res.json();
  studentsTable.innerHTML = data.map(s => `
    <tr>
      <td>${s.student_id}</td>
      <td>${s.name}</td>
      <td>${s.email}</td>
      <td>${s.course}</td>
      <td>0</td><td>0</td>
    </tr>`).join("");
}

/* --- FUNCTIONS FOR ATTENDANCE.HTML --- */

async function loadAttendanceStudents() {
  if (!attendanceTable) return;
  const res = await fetch("/api/students");
  const data = await res.json();
  
  attendanceTable.innerHTML = data.map(s => `
    <tr>
      <td>${s.student_id}</td>
      <td>${s.name}</td>
      <td>
        <select id="s${s.id}">
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
        </select>
      </td>
    </tr>
  `).join("");
}

async function saveAttendance() {
  const date = document.getElementById("attendanceDate").value;
  if (!date) { alert("Select Date"); return; }

  const res = await fetch("/api/students");
  const students = await res.json();

  const records = students.map(s => ({
    studentId: s.id,
    status: document.getElementById("s" + s.id).value
  }));

  await fetch("/api/attendance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ date, records })
  });

  alert("Attendance saved successfully ✅");
}

// Auto Load on Page Opening
if (courseSelect) loadCourses();
if (studentsTable) loadStudents();
if (attendanceTable) loadAttendanceStudents();