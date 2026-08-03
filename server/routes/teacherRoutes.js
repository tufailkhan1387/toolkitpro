import express from 'express';
import { optionalAuth, requireTeacher } from '../middleware/auth.js';
import {
  createCourse,
  getAttendanceRecords,
  getSubmissions,
  exportAttendanceCsv,
  exportSubmissionsCsv,
} from '../controllers/teacherController.js';

const router = express.Router();

router.use(optionalAuth);
router.use(requireTeacher);

router.post('/courses', createCourse);
router.get('/attendance', getAttendanceRecords);
router.get('/attendance/export', exportAttendanceCsv);
router.get('/submissions', getSubmissions);
router.get('/submissions/export', exportSubmissionsCsv);

export default router;
