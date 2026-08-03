import { getDb } from '../db/index.js';

export function createCourse(req, res) {
  try {
    const { name, code } = req.body || {};
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Course name is required' });
    }
    if (!code || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ success: false, error: 'Course code is required' });
    }
    const db = getDb();
    const existing = db.prepare('SELECT id FROM courses WHERE code = ?').get(code.trim());
    if (existing) {
      return res.status(409).json({ success: false, error: 'A course with this code already exists' });
    }
    const result = db.prepare('INSERT INTO courses (name, code) VALUES (?, ?)').run(name.trim(), code.trim());
    return res.status(201).json({ success: true, course: { id: result.lastInsertRowid, name: name.trim(), code: code.trim() } });
  } catch (err) {
    console.error('createCourse', err);
    return res.status(500).json({ success: false, error: 'Failed to create course' });
  }
}

export function getAttendanceRecords(req, res) {
  try {
    const { courseId, date, summary } = req.query;
    const db = getDb();

    if (summary === 'true') {
      const rows = db.prepare(
        `SELECT a.date, a.course_id, c.name AS course_name, c.code AS course_code,
                COUNT(*) AS total,
                SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS present,
                SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS absent,
                SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) AS late
         FROM attendance a
         JOIN courses c ON c.id = a.course_id
         WHERE (? IS NULL OR a.course_id = ?)
           AND (? IS NULL OR a.date = ?)
         GROUP BY a.date, a.course_id, c.name, c.code
         ORDER BY a.date DESC, c.name
         LIMIT 500`
      ).all(courseId || null, courseId || null, date || null, date || null);
      return res.json({ success: true, summary: rows });
    }

    const rows = db.prepare(
      `SELECT a.id, a.student_name, a.student_id, a.email, a.course_id, a.date, a.status, a.created_at,
              c.name AS course_name, c.code AS course_code
       FROM attendance a
       JOIN courses c ON c.id = a.course_id
       WHERE (? IS NULL OR a.course_id = ?)
         AND (? IS NULL OR a.date = ?)
       ORDER BY a.date DESC, a.student_name
       LIMIT 1000`
    ).all(courseId || null, courseId || null, date || null, date || null);
    return res.json({ success: true, records: rows });
  } catch (err) {
    console.error('getAttendanceRecords', err);
    return res.status(500).json({ success: false, error: 'Failed to load attendance' });
  }
}

export function getSubmissions(req, res) {
  try {
    const { assignmentId, courseId, lateOnly } = req.query;
    const db = getDb();
    let sql = `
      SELECT s.id, s.assignment_id, s.student_name, s.student_id, s.email, s.file_name, s.file_size,
             s.submitted_at, s.is_late, s.created_at,
             a.title AS assignment_title, a.due_date,
             c.name AS course_name, c.code AS course_code
      FROM submissions s
      JOIN assignment_definitions a ON a.id = s.assignment_id
      JOIN courses c ON c.id = a.course_id
      WHERE 1=1`;
    const params = [];
    if (assignmentId) { params.push(assignmentId); sql += ` AND s.assignment_id = ?`; }
    if (courseId) { params.push(courseId); sql += ` AND a.course_id = ?`; }
    if (lateOnly === 'true') { sql += ` AND s.is_late = 1`; }
    sql += ` ORDER BY s.submitted_at DESC LIMIT 500`;
    const rows = db.prepare(sql).all(...params);
    return res.json({ success: true, submissions: rows });
  } catch (err) {
    console.error('getSubmissions', err);
    return res.status(500).json({ success: false, error: 'Failed to load submissions' });
  }
}

export function exportAttendanceCsv(req, res) {
  try {
    const { courseId, date } = req.query;
    const db = getDb();
    const rows = db.prepare(
      `SELECT a.student_name, a.student_id, a.email, a.date, a.status, a.created_at, c.name AS course_name, c.code AS course_code
       FROM attendance a
       JOIN courses c ON c.id = a.course_id
       WHERE (? IS NULL OR a.course_id = ?) AND (? IS NULL OR a.date = ?)
       ORDER BY a.date DESC, a.student_name`
    ).all(courseId || null, courseId || null, date || null, date || null);

    const header = 'Student Name,Student ID,Email,Date,Status,Course,Code,Created At\n';
    const lines = rows.map((r) =>
      [r.student_name, r.student_id, r.email, r.date, r.status, r.course_name, r.course_code, r.created_at]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = header + lines.join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=attendance.csv');
    return res.send(csv);
  } catch (err) {
    console.error('exportAttendanceCsv', err);
    return res.status(500).json({ success: false, error: 'Export failed' });
  }
}

export function exportSubmissionsCsv(req, res) {
  try {
    const { assignmentId, courseId } = req.query;
    const db = getDb();
    let sql = `
      SELECT s.student_name, s.student_id, s.email, s.file_name, s.submitted_at, s.is_late, a.title AS assignment_title, c.name AS course_name
      FROM submissions s
      JOIN assignment_definitions a ON a.id = s.assignment_id
      JOIN courses c ON c.id = a.course_id
      WHERE 1=1`;
    const params = [];
    if (assignmentId) { params.push(assignmentId); sql += ` AND s.assignment_id = ?`; }
    if (courseId) { params.push(courseId); sql += ` AND a.course_id = ?`; }
    sql += ` ORDER BY s.submitted_at DESC`;
    const rows = db.prepare(sql).all(...params);

    const header = 'Student Name,Student ID,Email,File Name,Submitted At,Late,Assignment,Course\n';
    const lines = rows.map((r) =>
      [r.student_name, r.student_id, r.email, r.file_name, r.submitted_at, r.is_late ? 'Yes' : 'No', r.assignment_title, r.course_name]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = header + lines.join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=submissions.csv');
    return res.send(csv);
  } catch (err) {
    console.error('exportSubmissionsCsv', err);
    return res.status(500).json({ success: false, error: 'Export failed' });
  }
}
