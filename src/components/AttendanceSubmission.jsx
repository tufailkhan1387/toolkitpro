import { useState, useEffect, useCallback } from 'react';
import { getApiRoot } from '../lib/api';

const API = getApiRoot();

export default function AttendanceSubmission() {
  const [view, setView] = useState('form'); // 'form' | 'teacher'
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    studentName: '',
    studentId: '',
    email: '',
    courseId: '',
    status: 'present',
    file: null,
  });
  const [errors, setErrors] = useState({});
  const [submitStatus, setSubmitStatus] = useState(null); // { type, message } | null
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    fetch(`${API}/attendance/courses`)
      .then((r) => r.json())
      .then((d) => d.courses && setCourses(d.courses))
      .catch(() => {});
  }, []);

  const validate = () => {
    const e = {};
    if (!formData.studentName?.trim()) e.studentName = 'Student name is required';
    if (!formData.studentId?.trim()) e.studentId = 'Student ID / Roll number is required';
    if (!formData.email?.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) e.email = 'Enter a valid email address';
    if (!formData.courseId) e.courseId = 'Please select a course';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setSubmitStatus(null);
    try {
      const res = await fetch(`${API}/attendance/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: formData.studentName.trim(),
          studentId: formData.studentId.trim(),
          email: formData.email.trim(),
          courseId: Number(formData.courseId),
          date: today,
          status: formData.status,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitStatus({ type: 'error', message: data.error || 'Failed to submit attendance' });
        setSubmitting(false);
        return;
      }
      if (formData.file) {
        const fd = new FormData();
        fd.append('file', formData.file);
        fd.append('studentName', formData.studentName.trim());
        fd.append('studentId', formData.studentId.trim());
        fd.append('email', formData.email.trim());
        fd.append('courseId', formData.courseId);
        const up = await fetch(`${API}/submissions/upload`, { method: 'POST', body: fd });
        const upData = await up.json().catch(() => ({}));
        if (!up.ok) {
          setSubmitStatus({ type: 'warning', message: `Attendance saved. Assignment upload failed: ${upData.error || 'Unknown error'}` });
        } else {
          setSubmitStatus({ type: 'success', message: upData.isLate ? 'Attendance and assignment submitted (marked as late).' : 'Attendance and assignment submitted successfully.' });
        }
      } else {
        setSubmitStatus({ type: 'success', message: 'Attendance recorded successfully.' });
      }
      setFormData({ studentName: '', studentId: '', email: '', courseId: '', status: 'present', file: null });
    } catch (err) {
      setSubmitStatus({ type: 'error', message: err?.message || 'Something went wrong' });
    }
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--fg)]">
              Class Attendance & Assignment Submission
            </h2>
            <p className="text-[var(--muted)] mt-1">
              Submit attendance and optional assignment file. One submission per student per class per day.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setView('form')}
              className={`px-4 py-2 rounded-lg font-medium ${view === 'form' ? 'bg-[#4285f4] text-white' : 'bg-[var(--bg)] text-[var(--fg)] border border-[var(--border)]'}`}
            >
              Submit
            </button>
            <button
              type="button"
              onClick={() => setView('teacher')}
              className={`px-4 py-2 rounded-lg font-medium ${view === 'teacher' ? 'bg-[#4285f4] text-white' : 'bg-[var(--bg)] text-[var(--fg)] border border-[var(--border)]'}`}
            >
              Teacher Dashboard
            </button>
          </div>
        </div>

        {view === 'form' && (
          <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
            <div>
              <label className="block font-medium text-[var(--fg)] mb-1">Student Name *</label>
              <input
                type="text"
                value={formData.studentName}
                onChange={(e) => setFormData((p) => ({ ...p, studentName: e.target.value }))}
                className={`w-full px-4 py-2 rounded-lg border bg-[var(--bg)] text-[var(--fg)] ${errors.studentName ? 'border-red-500' : 'border-[var(--border)]'}`}
                placeholder="Full name"
              />
              {errors.studentName && <p className="text-red-500 text-sm mt-1">{errors.studentName}</p>}
            </div>
            <div>
              <label className="block font-medium text-[var(--fg)] mb-1">Student ID / Roll Number *</label>
              <input
                type="text"
                value={formData.studentId}
                onChange={(e) => setFormData((p) => ({ ...p, studentId: e.target.value }))}
                className={`w-full px-4 py-2 rounded-lg border bg-[var(--bg)] text-[var(--fg)] ${errors.studentId ? 'border-red-500' : 'border-[var(--border)]'}`}
                placeholder="e.g. 12345"
              />
              {errors.studentId && <p className="text-red-500 text-sm mt-1">{errors.studentId}</p>}
            </div>
            <div>
              <label className="block font-medium text-[var(--fg)] mb-1">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                className={`w-full px-4 py-2 rounded-lg border bg-[var(--bg)] text-[var(--fg)] ${errors.email ? 'border-red-500' : 'border-[var(--border)]'}`}
                placeholder="student@example.com"
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block font-medium text-[var(--fg)] mb-1">Course / Class *</label>
              <select
                value={formData.courseId}
                onChange={(e) => setFormData((p) => ({ ...p, courseId: e.target.value }))}
                className={`w-full px-4 py-2 rounded-lg border bg-[var(--bg)] text-[var(--fg)] ${errors.courseId ? 'border-red-500' : 'border-[var(--border)]'}`}
              >
                <option value="">— Select course —</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                ))}
              </select>
              {errors.courseId && <p className="text-red-500 text-sm mt-1">{errors.courseId}</p>}
            </div>
            <div>
              <label className="block font-medium text-[var(--fg)] mb-1">Date</label>
              <input type="text" value={today} readOnly className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] opacity-80" />
              <p className="text-xs text-[var(--muted)] mt-1">Auto-generated (today)</p>
            </div>
            <div>
              <label className="block font-medium text-[var(--fg)] mb-1">Attendance *</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
                className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
              >
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="late">Late</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[var(--fg)] mb-1">Assignment file (optional)</label>
              <input
                type="file"
                accept=".pdf,.docx,.zip"
                onChange={(e) => setFormData((p) => ({ ...p, file: e.target.files?.[0] || null }))}
                className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:bg-[#4285f4] file:text-white"
              />
              <p className="text-xs text-[var(--muted)] mt-1">PDF, DOCX, or ZIP (max 10 MB)</p>
            </div>
            {submitStatus && (
              <p className={`text-sm ${submitStatus.type === 'success' ? 'text-green-600' : submitStatus.type === 'warning' ? 'text-amber-600' : 'text-red-500'}`}>
                {submitStatus.message}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-lg bg-[#34a853] text-white font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? 'Submitting…' : 'Submit'}
            </button>
          </form>
        )}

        {view === 'teacher' && (
          <TeacherDashboard />
        )}
      </div>
    </div>
  );
}

function TeacherDashboard() {
  const [token, setToken] = useState(() => localStorage.getItem('teacher_token') || '');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [attendance, setAttendance] = useState({ records: [], summary: [] });
  const [submissions, setSubmissions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [courseName, setCourseName] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [courseError, setCourseError] = useState('');
  const [addingCourse, setAddingCourse] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filterDate, setFilterDate] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [summaryView, setSummaryView] = useState(false);

  const API = getApiRoot();

  const authHeaders = () => ({ headers: { Authorization: `Bearer ${token}` } });

  const loadCourses = useCallback(() => {
    fetch(`${API}/attendance/courses`)
      .then((r) => r.json())
      .then((d) => d.courses && setCourses(d.courses))
      .catch(() => {});
  }, [API]);

  useEffect(() => { if (token) loadCourses(); }, [token, loadCourses]);

  const handleAddCourse = async (e) => {
    e.preventDefault();
    setCourseError('');
    if (!courseName.trim() || !courseCode.trim()) {
      setCourseError('Name and code are required');
      return;
    }
    setAddingCourse(true);
    try {
      const res = await fetch(`${API}/teacher/courses`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: courseName.trim(), code: courseCode.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCourseError(data.error || 'Failed to add course');
        setAddingCourse(false);
        return;
      }
      setCourseName('');
      setCourseCode('');
      loadCourses();
    } catch {
      setCourseError('Network error');
    }
    setAddingCourse(false);
  };

  const loadData = useCallback(() => {
    if (!token) return;
    setLoading(true);
    const q = new URLSearchParams();
    if (filterDate) q.set('date', filterDate);
    if (filterCourse) q.set('courseId', filterCourse);
    if (summaryView) q.set('summary', 'true');
    Promise.all([
      fetch(`${API}/teacher/attendance?${q}`, authHeaders()).then((r) => r.json()),
      fetch(`${API}/teacher/submissions?${filterCourse ? `courseId=${filterCourse}` : ''}`, authHeaders()).then((r) => r.json()),
    ])
      .then(([att, sub]) => {
        if (summaryView) setAttendance({ records: [], summary: att.summary || [] });
        else setAttendance({ records: att.records || [], summary: [] });
        if (sub.submissions) setSubmissions(sub.submissions);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token, filterDate, filterCourse, summaryView]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.error || 'Login failed';
        if (msg.includes('MySQL') || msg.includes('DB_PASSWORD') || msg.includes('Backend/.env')) {
          setLoginError('Wrong backend. This app uses the local server with SQLite. Start it: cd server && npm run dev. Do not use a MySQL backend.');
        } else {
          setLoginError(msg);
        }
        setLoginLoading(false);
        return;
      }
      setToken(data.token);
      localStorage.setItem('teacher_token', data.token);
    } catch {
      setLoginError('Cannot reach server. Start the backend: cd server && npm run dev (runs on port 5001).');
    }
    setLoginLoading(false);
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('teacher_token');
  };

  const exportCsv = async (type) => {
    const q = new URLSearchParams();
    if (filterDate) q.set('date', filterDate);
    if (filterCourse) q.set('courseId', filterCourse);
    const res = await fetch(`${API}/teacher/${type}/export?${q}`, authHeaders());
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = type === 'attendance' ? 'attendance.csv' : 'submissions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!token) {
    return (
      <div className="max-w-md">
        <h3 className="text-lg font-semibold text-[var(--fg)] mb-4">Teacher login</h3>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
            placeholder="Email"
            className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
            required
          />
          <input
            type="password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
            required
          />
          {loginError && <p className="text-red-500 text-sm">{loginError}</p>}
          <button type="submit" disabled={loginLoading} className="px-4 py-2 rounded-lg bg-[#4285f4] text-white font-medium disabled:opacity-50">
            {loginLoading ? 'Logging in…' : 'Log in'}
          </button>
        </form>
        <p className="text-xs text-[var(--muted)] mt-2">Default: teacher@example.com / teacher123</p>
        <p className="text-xs text-[var(--muted)] mt-1">Uses SQLite (no MySQL). Run backend: <code className="bg-[var(--bg)] px-1 rounded">cd server && npm run dev</code></p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-[var(--fg)]">Dashboard</h3>
        <button type="button" onClick={handleLogout} className="text-sm text-red-500 hover:underline">Log out</button>
      </div>

      <div className="p-4 rounded-lg border border-[var(--border)] bg-[var(--bg)]">
        <h4 className="font-semibold text-[var(--fg)] mb-3">Add new course</h4>
        <p className="text-sm text-[var(--muted)] mb-3">New courses appear in Quizzes, Feedback, and Attendance.</p>
        <form onSubmit={handleAddCourse} className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs text-[var(--muted)] mb-1">Course name</label>
            <input
              type="text"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              placeholder="e.g. Mathematics 101"
              className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] text-[var(--fg)] w-48"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--muted)] mb-1">Course code</label>
            <input
              type="text"
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              placeholder="e.g. MATH-101"
              className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] text-[var(--fg)] w-32"
            />
          </div>
          <button type="submit" disabled={addingCourse} className="px-4 py-2 rounded-lg bg-[#34a853] text-white font-medium hover:opacity-90 disabled:opacity-50">
            {addingCourse ? 'Adding…' : 'Add course'}
          </button>
        </form>
        {courseError && <p className="text-red-500 text-sm mt-2">{courseError}</p>}
        {courses.length > 0 && (
          <p className="text-sm text-[var(--muted)] mt-3">Courses: {courses.map((c) => `${c.name} (${c.code})`).join(', ')}</p>
        )}
      </div>

      <div className="flex flex-wrap gap-4">
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
        />
        <select
          value={filterCourse}
          onChange={(e) => setFilterCourse(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] w-48"
        >
          <option value="">All courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-[var(--fg)]">
          <input type="checkbox" checked={summaryView} onChange={(e) => setSummaryView(e.target.checked)} />
          Summary
        </label>
        <button type="button" onClick={loadData} className="px-3 py-2 rounded-lg bg-[var(--border)] text-[var(--fg)]">Refresh</button>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => exportCsv('attendance')}
          className="px-4 py-2 rounded-lg border border-[var(--border)] text-[var(--fg)] text-sm font-medium hover:bg-[var(--border)]"
        >
          Export attendance CSV
        </button>
        <button
          type="button"
          onClick={() => exportCsv('submissions')}
          className="px-4 py-2 rounded-lg border border-[var(--border)] text-[var(--fg)] text-sm font-medium hover:bg-[var(--border)]"
        >
          Export submissions CSV
        </button>
      </div>
      {loading ? (
        <p className="text-[var(--muted)]">Loading…</p>
      ) : summaryView ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-[var(--fg)] border border-[var(--border)]">
            <thead><tr><th className="p-2 text-left">Date</th><th className="p-2 text-left">Course</th><th className="p-2">Present</th><th className="p-2">Absent</th><th className="p-2">Late</th></tr></thead>
            <tbody>
              {attendance.summary.map((r) => (
                <tr key={`${r.date}-${r.course_id}`} className="border-t border-[var(--border)]">
                  <td className="p-2">{r.date}</td><td className="p-2">{r.course_name} ({r.course_code})</td>
                  <td className="p-2 text-center">{r.present}</td><td className="p-2 text-center">{r.absent}</td><td className="p-2 text-center">{r.late}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <h4 className="font-semibold text-[var(--fg)]">Attendance records</h4>
          <div className="overflow-x-auto max-h-60 overflow-y-auto">
            <table className="w-full text-sm text-[var(--fg)] border border-[var(--border)]">
              <thead><tr><th className="p-2 text-left">Name</th><th className="p-2 text-left">ID</th><th className="p-2 text-left">Date</th><th className="p-2">Status</th><th className="p-2 text-left">Course</th></tr></thead>
              <tbody>
                {attendance.records.map((r) => (
                  <tr key={r.id} className="border-t border-[var(--border)]">
                    <td className="p-2">{r.student_name}</td><td className="p-2">{r.student_id}</td><td className="p-2">{r.date}</td>
                    <td className="p-2 capitalize">{r.status}</td><td className="p-2">{r.course_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h4 className="font-semibold text-[var(--fg)] mt-4">Submissions {submissions.some((s) => s.is_late) && <span className="text-amber-500">(late in yellow)</span>}</h4>
          <div className="overflow-x-auto max-h-60 overflow-y-auto">
            <table className="w-full text-sm text-[var(--fg)] border border-[var(--border)]">
              <thead><tr><th className="p-2 text-left">Student</th><th className="p-2 text-left">File</th><th className="p-2 text-left">Submitted</th><th className="p-2">Late</th></tr></thead>
              <tbody>
                {submissions.map((s) => (
                  <tr key={s.id} className={`border-t border-[var(--border)] ${s.is_late ? 'bg-amber-500/10' : ''}`}>
                    <td className="p-2">{s.student_name}</td><td className="p-2">{s.file_name}</td><td className="p-2">{s.submitted_at?.slice(0, 19)}</td>
                    <td className="p-2">{s.is_late ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
