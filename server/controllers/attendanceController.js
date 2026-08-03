import { getDb } from '../db/index.js';

const STATUSES = ['present', 'absent', 'late'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

export function submitAttendance(req, res) {
  try {
    const { studentName, studentId, email, courseId, status } = req.body || {};
    const date = req.body.date || new Date().toISOString().slice(0, 10);

    if (!studentName || typeof studentName !== 'string' || !studentName.trim()) {
      return res.status(400).json({ success: false, error: 'Student name is required' });
    }
    if (!studentId || typeof studentId !== 'string' || !studentId.trim()) {
      return res.status(400).json({ success: false, error: 'Student ID / Roll number is required' });
    }
    if (!email || !validateEmail(email)) {
      return res.status(400).json({ success: false, error: 'Valid email is required' });
    }
    const cid = courseId != null ? Number(courseId) : 1;
    if (!Number.isInteger(cid) || cid < 1) {
      return res.status(400).json({ success: false, error: 'Valid course is required' });
    }
    if (!status || !STATUSES.includes(status)) {
      return res.status(400).json({ success: false, error: 'Attendance status must be present, absent, or late' });
    }
    const dateStr = String(date).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return res.status(400).json({ success: false, error: 'Invalid date format (use YYYY-MM-DD)' });
    }

    const db = getDb();
    const course = db.prepare('SELECT id FROM courses WHERE id = ?').get(cid);
    if (!course) {
      return res.status(400).json({ success: false, error: 'Course not found' });
    }

    const sid = String(studentId).trim();
    const existing = db.prepare(
      'SELECT id FROM attendance WHERE student_id = ? AND course_id = ? AND date = ?'
    ).get(sid, cid, dateStr);
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'Only one attendance submission per student per class per day is allowed. You have already submitted.',
      });
    }

    db.prepare(
      `INSERT INTO attendance (student_name, student_id, email, course_id, date, status)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      String(studentName).trim(),
      sid,
      String(email).trim().toLowerCase(),
      cid,
      dateStr,
      status
    );

    return res.status(201).json({
      success: true,
      message: 'Attendance recorded successfully',
    });
  } catch (err) {
    console.error('submitAttendance', err);
    return res.status(500).json({ success: false, error: 'Failed to record attendance' });
  }
}

export function listCourses(req, res) {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT id, name, code FROM courses ORDER BY name').all();
    return res.json({ success: true, courses: rows });
  } catch (err) {
    console.error('listCourses', err);
    return res.status(500).json({ success: false, error: 'Failed to load courses' });
  }
}
