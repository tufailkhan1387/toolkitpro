import { getDb } from '../db/index.js';

const ALLOWED_MIMES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'application/x-zip-compressed',
];
const ALLOWED_EXT = ['.pdf', '.docx', '.zip'];
const DEFAULT_MAX_MB = 10;

function getExtension(name) {
  const i = name.lastIndexOf('.');
  return i >= 0 ? name.slice(i).toLowerCase() : '';
}

function validateEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function uploadSubmission(req, res) {
  try {
    const file = req.file;
    if (!file || !file.path) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }
    const ext = getExtension(file.originalname || file.filename);
    if (!ALLOWED_EXT.includes(ext)) {
      return res.status(400).json({
        success: false,
        error: 'Allowed file types: PDF, DOCX, ZIP',
      });
    }

    const { studentName, studentId, email, assignmentId, courseId } = req.body || {};
    if (!studentName || typeof studentName !== 'string' || !studentName.trim()) {
      return res.status(400).json({ success: false, error: 'Student name is required' });
    }
    if (!studentId || typeof studentId !== 'string' || !studentId.trim()) {
      return res.status(400).json({ success: false, error: 'Student ID is required' });
    }
    if (!email || !validateEmail(email)) {
      return res.status(400).json({ success: false, error: 'Valid email is required' });
    }

    const db = getDb();
    let assignmentIdNum = assignmentId != null ? Number(assignmentId) : null;
    if (!assignmentIdNum && courseId != null) {
      const row = db.prepare(
        'SELECT id, due_date, allow_resubmission, max_file_size_mb FROM assignment_definitions WHERE course_id = ? ORDER BY id LIMIT 1'
      ).get(Number(courseId));
      if (row) assignmentIdNum = row.id;
    }
    if (!assignmentIdNum) {
      const row = db.prepare(
        'SELECT id, due_date, allow_resubmission, max_file_size_mb FROM assignment_definitions ORDER BY id LIMIT 1'
      ).get();
      if (row) assignmentIdNum = row.id;
    }
    if (!assignmentIdNum) {
      return res.status(400).json({ success: false, error: 'No assignment found. Contact your teacher.' });
    }

    const def = db.prepare(
      'SELECT id, due_date, allow_resubmission, max_file_size_mb FROM assignment_definitions WHERE id = ?'
    ).get(assignmentIdNum);
    if (!def) {
      return res.status(400).json({ success: false, error: 'Assignment not found' });
    }

    const maxBytes = (def.max_file_size_mb || DEFAULT_MAX_MB) * 1024 * 1024;
    if (file.size > maxBytes) {
      return res.status(400).json({
        success: false,
        error: `File size must be under ${def.max_file_size_mb || DEFAULT_MAX_MB} MB`,
      });
    }

    const sid = String(studentId).trim();
    const existing = db.prepare(
      'SELECT id, submitted_at FROM submissions WHERE assignment_id = ? AND student_id = ? ORDER BY id DESC LIMIT 1'
    ).get(assignmentIdNum, sid);
    if (existing && !def.allow_resubmission) {
      return res.status(409).json({
        success: false,
        error: 'Resubmission is not allowed for this assignment.',
      });
    }

    const now = new Date().toISOString();
    const dueDate = def.due_date ? new Date(def.due_date) : null;
    const isLate = dueDate ? new Date(now) > dueDate : false;

    const relativePath = file.path.startsWith(process.cwd()) ? file.path.slice(process.cwd().length).replace(/\\/g, '/') : file.filename;

    db.prepare(
      `INSERT INTO submissions (assignment_id, student_name, student_id, email, file_path, file_name, file_size, submitted_at, is_late)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      assignmentIdNum,
      String(studentName).trim(),
      sid,
      String(email).trim().toLowerCase(),
      relativePath,
      file.originalname || file.filename,
      file.size,
      now,
      isLate ? 1 : 0
    );

    return res.status(201).json({
      success: true,
      message: isLate ? 'Submission received (marked as late).' : 'Assignment submitted successfully.',
      isLate,
    });
  } catch (err) {
    console.error('uploadSubmission', err);
    return res.status(500).json({ success: false, error: 'Failed to save submission' });
  }
}

export function listAssignments(req, res) {
  try {
    const db = getDb();
    const rows = db.prepare(
      `SELECT a.id, a.course_id, a.title, a.due_date, a.allow_resubmission, a.max_file_size_mb, c.name AS course_name, c.code AS course_code
       FROM assignment_definitions a
       JOIN courses c ON c.id = a.course_id
       ORDER BY c.name, a.title`
    ).all();
    return res.json({ success: true, assignments: rows });
  } catch (err) {
    console.error('listAssignments', err);
    return res.status(500).json({ success: false, error: 'Failed to load assignments' });
  }
}
