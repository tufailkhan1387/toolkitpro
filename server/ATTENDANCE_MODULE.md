# Class Attendance & Assignment Submission Module

## Overview

Unified form for **class attendance** (Present / Absent / Late) and **assignment submission** (file upload: PDF, DOCX, ZIP). Data is stored in SQLite and persists across refresh, logout, and restart. Teacher dashboard provides attendance records, summary, submissions list (with late highlighting), and CSV export.

---

## Folder Structure

```
server/
├── db/
│   ├── schema.sql          # Tables: users, courses, attendance, assignment_definitions, submissions
│   └── index.js            # getDb(), migrations, hashPassword, verifyPassword
├── middleware/
│   └── auth.js             # optionalAuth, requireTeacher, login (JWT)
├── controllers/
│   ├── attendanceController.js   # submitAttendance, listCourses
│   ├── submissionController.js   # uploadSubmission, listAssignments
│   └── teacherController.js      # getAttendanceRecords, getSubmissions, export*Csv
├── routes/
│   ├── attendanceRoutes.js      # GET /courses, POST /submit
│   ├── submissionRoutes.js      # GET /assignments, POST /upload (multer)
│   └── teacherRoutes.js         # GET /attendance, /attendance/export, /submissions, /submissions/export
├── uploads/                 # Assignment files (create automatically)
└── index.js                 # Mounts routes, CORS

src/components/
├── AttendanceSubmission.jsx  # Form + Teacher dashboard (login, tables, export)
└── GoogleForms.jsx          # Tabs; attendance tab renders <AttendanceSubmission />
```

---

## Database Schema

- **users** – id, email, password_hash, role (student | teacher | admin)
- **courses** – id, name, code
- **attendance** – id, student_name, student_id, email, course_id, date, status (present | absent | late), created_at; **UNIQUE(student_id, course_id, date)**
- **assignment_definitions** – id, course_id, title, due_date, allow_resubmission, max_file_size_mb
- **submissions** – id, assignment_id, student_name, student_id, email, file_path, file_name, file_size, submitted_at, is_late

---

## API Routes

| Method | Route | Auth | Description |
|--------|--------|------|-------------|
| GET | /api/attendance/courses | No | List courses for dropdown |
| POST | /api/attendance/submit | No | Submit attendance (body: studentName, studentId, email, courseId, status, date?) |
| GET | /api/submissions/assignments | No | List assignments |
| POST | /api/submissions/upload | No | Multipart: file + studentName, studentId, email, courseId? or assignmentId? |
| POST | /api/auth/login | No | Body: email, password → { token, user } (teacher/admin only) |
| GET | /api/teacher/attendance | Bearer | Query: date?, courseId?, summary=true? → records or summary |
| GET | /api/teacher/attendance/export | Bearer | CSV download |
| GET | /api/teacher/submissions | Bearer | Query: assignmentId?, courseId?, lateOnly? |
| GET | /api/teacher/submissions/export | Bearer | CSV download |

---

## Data Flow

1. **Form submit (student)**  
   Frontend collects: Student Name, Student ID, Email, Course, Date (auto), Attendance status, optional file.  
   → `POST /api/attendance/submit` (JSON) → server validates, checks duplicate (student_id + course_id + date), inserts into `attendance`.  
   → If file selected: `POST /api/submissions/upload` (multipart) → server validates type/size, resolves assignment (by course or default), checks allow_resubmission, sets is_late from due_date, saves file to disk and row in `submissions`.

2. **Teacher dashboard**  
   Teacher logs in → `POST /api/auth/login` → receives JWT.  
   Frontend stores token, sends `Authorization: Bearer <token>` on each request.  
   → `GET /api/teacher/attendance?date=&courseId=&summary=` → returns records or summary.  
   → `GET /api/teacher/submissions` → returns list; late submissions highlighted.  
   → Export: `GET /api/teacher/attendance/export` or `.../submissions/export` with Bearer token → server returns CSV; frontend fetches with token and triggers download.

3. **Persistence**  
   All data is in SQLite (`server/db/attendance.db` by default). Survives restart. File uploads stored under `server/uploads/` (or `UPLOAD_DIR`).

---

## Security & Validation

- **Attendance**: One submission per (student_id, course_id, date); 409 if duplicate. Required fields and email format validated server-side.
- **Submissions**: File type (PDF, DOCX, ZIP) and size (per-assignment max) validated; late computed from due_date; resubmission only if assignment allows.
- **Teacher routes**: Protected by `optionalAuth` + `requireTeacher` (JWT or TEACHER_API_KEY). Login only for role teacher/admin.

---

## Default Seed

- Course: "General" (GEN-101).  
- Assignment: "General Assignment" for that course (resubmission allowed, 10 MB).  
- User: teacher@example.com / teacher123 (role: teacher).

---

## Running

1. In `server/`: `npm install` then `npm run dev`.  
2. Frontend: from project root, `npm run dev` (Vite proxies `/api` to backend).  
3. Open **Forms for Education** → **Attendance & Submissions** → submit form or use **Teacher Dashboard** (log in with teacher@example.com / teacher123).
