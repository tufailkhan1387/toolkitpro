import express from 'express';
import { submitAttendance, listCourses } from '../controllers/attendanceController.js';

const router = express.Router();

router.get('/courses', listCourses);
router.post('/submit', submitAttendance);

export default router;
