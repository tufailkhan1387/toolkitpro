import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiUrl } from '../lib/api';
import RelatedTools from './RelatedTools';
import Disqus from './Disqus';
import emailjs from '@emailjs/browser';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 10 }, (_, i) => i + 8); // 8 AM - 5 PM

const TEACHER_COLORS = [
  '#0d9488', '#059669', '#2563eb', '#7c3aed', '#c026d3',
  '#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#0891b2',
];

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
const STORAGE_KEY = 'toolkit_google_calendar_data';

const DEFAULT_REMINDERS = [
  { id: 1, title: 'Math Midterm', date: '2025-02-15', type: 'exam', reminderSentAt: null },
  { id: 2, title: 'Essay Submission', date: '2025-02-18', type: 'deadline', reminderSentAt: null },
  { id: 3, title: 'Science Quiz', date: '2025-02-20', type: 'exam', reminderSentAt: null },
];
const DEFAULT_TEACHERS = [
  { id: 1, name: 'Dr. Sarah Chen', subject: 'Mathematics', slots: ['Mon 2-4 PM', 'Wed 10-12 PM'], booked: [], color: '#0d9488' },
  { id: 2, name: 'Prof. James Wilson', subject: 'English', slots: ['Tue 1-3 PM', 'Thu 11-1 PM'], booked: [], color: '#2563eb' },
  { id: 3, name: 'Dr. Emily Davis', subject: 'Science', slots: ['Mon 3-5 PM', 'Fri 9-11 AM'], booked: [], color: '#7c3aed' },
];
const DEFAULT_EVENTS = [
  { id: 1, title: 'Math 101', day: 1, hour: 9, duration: 1, type: 'class', teacherId: 1 },
  { id: 2, title: 'English Lit', day: 2, hour: 10, duration: 1, type: 'class', teacherId: 2 },
  { id: 3, title: 'Lab Report Due', day: 3, hour: 14, type: 'assignment' },
  { id: 4, title: 'Science Lab', day: 3, hour: 11, duration: 2, type: 'class', teacherId: 3 },
  { id: 5, title: 'History Essay', day: 4, hour: 16, type: 'assignment' },
];

const loadStored = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
};

const saveStored = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (_) { }
};

const GoogleCalender = () => {
  const [activeTab, setActiveTab] = useState('calendar');
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    return d;
  });
  const stored = loadStored();
  const [reminders, setReminders] = useState(stored?.reminders ?? DEFAULT_REMINDERS);
  const [newReminder, setNewReminder] = useState({ title: '', date: '', type: 'deadline' });
  const [reminderEmail, setReminderEmail] = useState(stored?.reminderEmail ?? '');
  const [reminderEmailError, setReminderEmailError] = useState('');
  const [reminderSendStatus, setReminderSendStatus] = useState(null);
  const [teachers, setTeachers] = useState(stored?.teachers ?? DEFAULT_TEACHERS);
  const [newTeacher, setNewTeacher] = useState({ name: '', subject: '', slotsText: '', color: TEACHER_COLORS[0] });
  const [bookings, setBookings] = useState(stored?.bookings ?? []);
  const [scheduleEvents, setScheduleEvents] = useState(stored?.scheduleEvents ?? DEFAULT_EVENTS);
  const [newEvent, setNewEvent] = useState({
    title: '', type: 'class', day: 1, hour: 9, duration: 1, teacherId: '',
  });

  const [cooldownTicker, setCooldownTicker] = useState(0);

  const persist = useCallback(() => {
    saveStored({ reminders, teachers, bookings, scheduleEvents, reminderEmail });
  }, [reminders, teachers, bookings, scheduleEvents, reminderEmail]);

  useEffect(() => {
    persist();
  }, [persist]);

  useEffect(() => {
    document.title = 'AI Google Calendar: Smart Scheduling, Focus Protection & Instant Planning';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Discover how an AI Google Calendar assistant automates meeting coordination, protects focus time, resolves scheduling conflicts, and streamlines your daily workflow.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Discover how an AI Google Calendar assistant automates meeting coordination, protects focus time, resolves scheduling conflicts, and streamlines your daily workflow.';
      document.getElementsByTagName('head')[0].appendChild(meta);
    }

    // Add robots meta tag
    let metaRobots = document.querySelector('meta[name="robots"]');
    if (metaRobots) {
      metaRobots.setAttribute('content', 'index, follow');
    } else {
      metaRobots = document.createElement('meta');
      metaRobots.name = 'robots';
      metaRobots.content = 'index, follow';
      document.getElementsByTagName('head')[0].appendChild(metaRobots);
    }

    // Add canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    const canonicalUrl = window.location.origin + window.location.pathname;
    if (canonicalLink) {
      canonicalLink.setAttribute('href', canonicalUrl);
    } else {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      canonicalLink.href = canonicalUrl;
      document.getElementsByTagName('head')[0].appendChild(canonicalLink);
    }
  }, []);

  useEffect(() => {
    const pk = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
    if (pk && typeof emailjs.init === 'function') emailjs.init({ publicKey: pk });
  }, []);

  useEffect(() => {
    const hasCooldown = reminders.some((r) => r.reminderSentAt != null && Date.now() - r.reminderSentAt < TWENTY_FOUR_HOURS_MS);
    if (!hasCooldown) return;
    const interval = setInterval(() => setCooldownTicker((n) => n + 1), 60 * 1000);
    return () => clearInterval(interval);
  }, [reminders]);

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(currentWeekStart);
    d.setDate(currentWeekStart.getDate() + i);
    return d;
  });

  const goPrevWeek = () => {
    const d = new Date(currentWeekStart);
    d.setDate(d.getDate() - 7);
    setCurrentWeekStart(d);
  };

  const goNextWeek = () => {
    const d = new Date(currentWeekStart);
    d.setDate(d.getDate() + 7);
    setCurrentWeekStart(d);
  };

  const getEventsAt = (dayIndex, hour) => {
    return scheduleEvents.filter((e) => {
      if (e.day !== dayIndex) return false;
      const duration = e.duration ?? 1;
      return hour >= e.hour && hour < e.hour + duration;
    });
  };

  const getReminderCooldownMs = (r) => {
    if (!r.reminderSentAt) return 0;
    const elapsed = Date.now() - r.reminderSentAt;
    return elapsed >= TWENTY_FOUR_HOURS_MS ? 0 : TWENTY_FOUR_HOURS_MS - elapsed;
  };

  const canSendReminder = (r) => getReminderCooldownMs(r) === 0;

  const isValidEmail = (email) => {
    const trimmed = (email || '').trim();
    if (!trimmed) return false;
    const at = trimmed.indexOf('@');
    if (at <= 0 || at === trimmed.length - 1) return false;
    const domain = trimmed.slice(at + 1);
    if (!domain.includes('.') || domain.startsWith('.') || domain.endsWith('.')) return false;
    return true;
  };

  const validateReminderEmail = () => {
    const trimmed = reminderEmail.trim();
    if (!trimmed) {
      setReminderEmailError('Enter your email to receive reminders.');
      return false;
    }
    if (!isValidEmail(reminderEmail)) {
      setReminderEmailError('Please enter a valid email address.');
      return false;
    }
    setReminderEmailError('');
    return true;
  };

  const formatCooldown = (ms) => {
    const hours = Math.floor(ms / (60 * 60 * 1000));
    const mins = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  const handleAddReminder = (e) => {
    e.preventDefault();
    if (!newReminder.title.trim() || !newReminder.date) return;
    setReminders((prev) => [
      ...prev,
      { id: Date.now(), title: newReminder.title.trim(), date: newReminder.date, type: newReminder.type, reminderSentAt: null },
    ]);
    setNewReminder({ title: '', date: '', type: 'deadline' });
  };

  const reminderApiUrl = () => import.meta.env.VITE_REMINDER_API_URL?.trim() || apiUrl('/reminders');

  const emailjsConfigured = () => {
    const pk = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
    const sid = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const tid = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    return !!(pk && sid && tid);
  };

  const canSendRealEmail = () => reminderApiUrl() || emailjsConfigured();

  const handleSendReminder = async (id) => {
    if (!validateReminderEmail()) return;
    const reminder = reminders.find((r) => r.id === id);
    if (!reminder) return;

    const email = reminderEmail.trim();
    const message = `Reminder: ${reminder.title} (${reminder.type}) is due on ${reminder.date}.`;
    setReminderSendStatus({ type: 'sending', id });

    const formUrl = (import.meta.env.VITE_GOOGLE_FORM_ATTENDANCE_SUBMISSION_URL || '').trim().replace(/viewform\?embedded=true/, 'viewform') || undefined;

    const apiUrl = reminderApiUrl();
    if (apiUrl) {
      try {
        const url = `${apiUrl.replace(/\/$/, '')}/send`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: email,
            reminder_title: reminder.title,
            reminder_date: reminder.date,
            reminder_type: reminder.type,
            message,
            form_submission_url: formUrl,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = res.status === 404
            ? 'Backend not reachable. Ensure the server is running: cd server && npm run dev'
            : (data.error || `Request failed (${res.status})`);
          setReminderSendStatus({ type: 'error', message: msg, id });
          return;
        }
        setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, reminderSentAt: Date.now() } : r)));
        setReminderSendStatus({ type: 'sent', message: `Reminder sent to ${email}. Check your inbox (and spam).`, id });
      } catch (err) {
        setReminderSendStatus({ type: 'error', message: err?.message || 'Network error', id });
        return;
      }
    } else if (emailjsConfigured()) {
      try {
        const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
        const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
        const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
        if (typeof emailjs.init === 'function') {
          emailjs.init({ publicKey });
        }
        const messageWithForm = formUrl ? `${message}\n\nSubmit attendance & assignments: ${formUrl}` : message;
        await emailjs.send(serviceId, templateId, {
          to_email: email,
          reminder_title: reminder.title,
          reminder_date: reminder.date,
          reminder_type: reminder.type,
          message: messageWithForm,
        });
        setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, reminderSentAt: Date.now() } : r)));
        setReminderSendStatus({ type: 'sent', message: `Reminder sent to ${email}. Check your inbox (and spam).`, id });
      } catch (err) {
        setReminderSendStatus({ type: 'error', message: err?.text || err?.message || 'Failed to send email', id });
        return;
      }
    } else {
      setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, reminderSentAt: Date.now() } : r)));
      setReminderSendStatus({ type: 'sent', message: 'Reminder recorded (no email sent — see notice below)', id });
    }

    setTimeout(() => setReminderSendStatus(null), 4000);
  };

  const handleBookOfficeHours = (teacherId, slot) => {
    const teacher = teachers.find((t) => t.id === teacherId);
    if (!teacher) return;
    setBookings((prev) => [...prev, { teacherId, teacherName: teacher.name, slot, id: Date.now() }]);
    setTeachers((prev) =>
      prev.map((t) => (t.id === teacherId ? { ...t, booked: [...t.booked, slot] } : t))
    );
  };

  const isSlotBooked = (teacherId, slot) => {
    const teacher = teachers.find((t) => t.id === teacherId);
    return teacher?.booked?.includes(slot) || bookings.some((b) => b.teacherId === teacherId && b.slot === slot);
  };

  const getEventColor = (event) => {
    if (event.type === 'assignment') return { bg: 'bg-amber-500/20', text: 'text-amber-700 dark:text-amber-400', border: 'border-amber-500/40' };
    const teacher = teachers.find((t) => t.id === event.teacherId);
    const hex = teacher?.color || '#0d9488';
    return { hex, bg: '', text: '', border: '' };
  };

  const handleAddTeacher = (e) => {
    e.preventDefault();
    if (!newTeacher.name.trim() || !newTeacher.subject.trim()) return;
    const slots = newTeacher.slotsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const nextId = Math.max(0, ...teachers.map((t) => t.id)) + 1;
    const color = newTeacher.color || TEACHER_COLORS[teachers.length % TEACHER_COLORS.length];
    setTeachers((prev) => [
      ...prev,
      { id: nextId, name: newTeacher.name.trim(), subject: newTeacher.subject.trim(), slots: slots.length ? slots : ['TBD'], booked: [], color },
    ]);
    setNewTeacher({ name: '', subject: '', slotsText: '', color: TEACHER_COLORS[(teachers.length + 1) % TEACHER_COLORS.length] });
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!newEvent.title.trim()) return;
    const nextId = Math.max(0, ...scheduleEvents.map((ev) => ev.id)) + 1;
    const payload = {
      id: nextId,
      title: newEvent.title.trim(),
      day: Number(newEvent.day),
      hour: Number(newEvent.hour),
      duration: newEvent.type === 'class' ? Number(newEvent.duration) || 1 : undefined,
      type: newEvent.type,
    };
    if (newEvent.type === 'class' && newEvent.teacherId) payload.teacherId = Number(newEvent.teacherId);
    setScheduleEvents((prev) => [...prev, payload]);
    setNewEvent({ title: '', type: 'class', day: 1, hour: 9, duration: 1, teacherId: '' });
  };

  const handleRemoveEvent = (id) => {
    setScheduleEvents((prev) => prev.filter((ev) => ev.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] overflow-x-hidden">
      <div className="bg-gradient-to-r from-[#0d9488] to-[#059669] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📅</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Class Calendar & Office Hours
        </h1>

      </div>

      <div className="flex-1 w-full max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 min-w-0 overflow-x-hidden">
        <div className="flex flex-wrap gap-2 mb-6 border-b border-[var(--border)] pb-4">
          {['google-calendar', 'calendar', 'reminders', 'office-hours'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-semibold capitalize transition-colors ${activeTab === tab
                  ? 'bg-[#0d9488] text-white'
                  : 'bg-[var(--card-bg)] text-[var(--fg)] border border-[var(--border)] hover:bg-[var(--border)]'
                }`}
            >
              {tab === 'google-calendar' && '📅 Google Calendar'}
              {tab === 'calendar' && '📆 Shared Schedule'}
              {tab === 'reminders' && '🔔 Reminders'}
              {tab === 'office-hours' && '👩‍🏫 Office Hours'}
            </button>
          ))}
        </div>

        {activeTab === 'google-calendar' && (
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 text-[var(--fg)]">Google Calendar</h2>
            <p className="text-[var(--muted)] mb-4">Class schedules, deadlines, and events. Updates in real time from Google Calendar.</p>
            {(() => {
              const embedUrl = (import.meta.env.VITE_GOOGLE_CALENDAR_EMBED_URL || '').trim();
              if (embedUrl) {
                return (
                  <div className="relative w-full max-w-full overflow-hidden rounded-lg border border-[var(--border)]" style={{ minHeight: 500 }}>
                    <iframe
                      src={embedUrl}
                      style={{ border: 0, maxWidth: '100%' }}
                      width="100%"
                      height="600"
                      frameBorder="0"
                      scrolling="no"
                      title="Google Calendar"
                      className="w-full min-h-[450px] sm:min-h-[550px]"
                    />
                  </div>
                );
              }
              return (
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg text-[var(--fg)]">
                  <p className="font-semibold mb-2">Calendar not configured</p>
                  <p className="text-sm">Add <code className="bg-[var(--bg)] px-1 rounded">VITE_GOOGLE_CALENDAR_EMBED_URL</code> to .env. Create a calendar at calendar.google.com → Settings → Integrate calendar → Embed code. Use the src URL.</p>
                </div>
              );
            })()}
          </div>
        )}

        {activeTab === 'calendar' && (
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 text-[var(--fg)]">Shared Class Schedule & Assignments</h2>
            <div className="flex items-center justify-between mb-4 gap-2">
              <button
                onClick={goPrevWeek}
                className="px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[var(--fg)] font-medium hover:bg-[var(--border)]"
              >
                ← Previous
              </button>
              <span className="text-[var(--fg)] font-semibold">
                Week of {currentWeekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
              <button
                onClick={goNextWeek}
                className="px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[var(--fg)] font-medium hover:bg-[var(--border)]"
              >
                Next →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="border border-[var(--border)] p-2 text-[var(--fg)] font-semibold w-14">Time</th>
                    {weekDates.map((d, i) => (
                      <th key={i} className="border border-[var(--border)] p-2 text-[var(--fg)] font-semibold min-w-[100px]">
                        {DAYS[i]} {d.getDate()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {HOURS.map((hour) => (
                    <tr key={hour}>
                      <td className="border border-[var(--border)] p-1 text-[var(--muted)] text-xs">
                        {hour === 12 ? '12 PM' : hour > 12 ? `${hour - 12} PM` : `${hour} AM`}
                      </td>
                      {weekDates.map((_, dayIndex) => {
                        const events = getEventsAt(dayIndex, hour);
                        return (
                          <td key={dayIndex} className="border border-[var(--border)] p-1 align-top">
                            <div className="flex flex-col gap-1">
                              {events.map((event) => {
                                const c = getEventColor(event);
                                if (event.type === 'class' && c.hex) {
                                  return (
                                    <div
                                      key={event.id}
                                      className="text-xs p-1.5 rounded border"
                                      style={{ backgroundColor: `${c.hex}20`, color: c.hex, borderColor: `${c.hex}60` }}
                                    >
                                      {event.title}
                                    </div>
                                  );
                                }
                                return (
                                  <div
                                    key={event.id}
                                    className="text-xs p-1.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/40"
                                  >
                                    {event.title}{event.type === 'assignment' && ' (Due)'}
                                  </div>
                                );
                              })}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap gap-4 mt-4 text-sm">
              {teachers.map((t) => (
                <span key={t.id} className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded border" style={{ backgroundColor: `${t.color}30`, borderColor: `${t.color}80` }} />
                  {t.name}
                </span>
              ))}
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded bg-amber-500/20 border border-amber-500/40" /> Assignment
              </span>
            </div>

            <div className="mt-6 pt-6 border-t border-[var(--border)]">
              <h3 className="text-lg font-bold mb-3 text-[var(--fg)]">Add to calendar</h3>
              <p className="text-[var(--muted)] text-sm mb-4">Add classes or assignments — the calendar above updates immediately.</p>
              <form onSubmit={handleAddEvent} className="flex flex-col gap-3 max-w-2xl">
                <div className="flex flex-wrap gap-3 items-end">
                  <label className="min-w-[140px]">
                    <span className="block text-sm font-medium text-[var(--fg)] mb-1">Title</span>
                    <input
                      type="text"
                      placeholder="e.g. Physics 101"
                      value={newEvent.title}
                      onChange={(e) => setNewEvent((p) => ({ ...p, title: e.target.value }))}
                      className="w-full min-w-[140px] px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                    />
                  </label>
                  <label>
                    <span className="block text-sm font-medium text-[var(--fg)] mb-1">Type</span>
                    <select
                      value={newEvent.type}
                      onChange={(e) => setNewEvent((p) => ({ ...p, type: e.target.value }))}
                      className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                    >
                      <option value="class">Class</option>
                      <option value="assignment">Assignment</option>
                    </select>
                  </label>
                  {newEvent.type === 'class' && (
                    <label>
                      <span className="block text-sm font-medium text-[var(--fg)] mb-1">Teacher</span>
                      <select
                        value={newEvent.teacherId}
                        onChange={(e) => setNewEvent((p) => ({ ...p, teacherId: e.target.value }))}
                        className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] min-w-[140px]"
                      >
                        <option value="">— Select —</option>
                        {teachers.map((t) => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    <span className="block text-sm font-medium text-[var(--fg)] mb-1">Day</span>
                    <select
                      value={newEvent.day}
                      onChange={(e) => setNewEvent((p) => ({ ...p, day: e.target.value }))}
                      className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                    >
                      {DAYS.map((d, i) => (
                        <option key={i} value={i}>{d}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="block text-sm font-medium text-[var(--fg)] mb-1">Hour (start)</span>
                    <select
                      value={newEvent.hour}
                      onChange={(e) => setNewEvent((p) => ({ ...p, hour: e.target.value }))}
                      className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                    >
                      {HOURS.map((h) => (
                        <option key={h} value={h}>{h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`}</option>
                      ))}
                    </select>
                  </label>
                  {newEvent.type === 'class' && (
                    <label>
                      <span className="block text-sm font-medium text-[var(--fg)] mb-1">Duration (hrs)</span>
                      <select
                        value={newEvent.duration}
                        onChange={(e) => setNewEvent((p) => ({ ...p, duration: e.target.value }))}
                        className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                      >
                        {[1, 2, 3].map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <button type="submit" className="px-4 py-2 rounded-lg bg-[#0d9488] text-white font-semibold hover:opacity-90">
                    Add to calendar
                  </button>
                </div>
              </form>
            </div>

            <div className="mt-6 pt-6 border-t border-[var(--border)]">
              <h3 className="text-lg font-bold mb-3 text-[var(--fg)]">Schedule events</h3>
              <p className="text-[var(--muted)] text-sm mb-3">Remove an event to update the calendar.</p>
              <ul className="space-y-2">
                {scheduleEvents.map((ev) => {
                  const teacher = ev.teacherId ? teachers.find((t) => t.id === ev.teacherId) : null;
                  return (
                    <li key={ev.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                      <div className="flex items-center gap-2">
                        {teacher && (
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: teacher.color }} />
                        )}
                        <span className="font-medium text-[var(--fg)]">{ev.title}</span>
                        <span className="text-sm text-[var(--muted)]">
                          {DAYS[ev.day]} {ev.hour === 12 ? '12 PM' : ev.hour > 12 ? `${ev.hour - 12} PM` : `${ev.hour} AM`}
                          {ev.duration && ` (${ev.duration}h)`} — {ev.type === 'assignment' ? 'Assignment' : 'Class'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveEvent(ev.id)}
                        className="px-3 py-1.5 rounded-lg text-sm font-medium bg-red-500/20 text-red-600 dark:text-red-400 hover:bg-red-500/30"
                      >
                        Remove
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'reminders' && (
          <div className="space-y-6">
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 text-[var(--fg)]">Upcoming Exams & Deadlines</h2>
              <p className="text-[var(--muted)] text-sm mb-4">Add items and send reminder messages to your email before due dates.</p>

              {!canSendRealEmail() && (
                <div className="mb-4 p-4 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-800 dark:text-amber-200 text-sm space-y-2">
                  <p><strong>You haven’t received an email because no email is sent yet.</strong> Your reminders and email are saved in the browser and persist after refresh. To get real emails in your inbox, use one of these:</p>
                  <p className="font-medium mt-2">Option A — SMTP (backend)</p>
                  <ol className="list-decimal list-inside space-y-1 ml-1">
                    <li>In <code className="bg-black/10 dark:bg-white/10 px-1 rounded">server/.env</code> set <code className="bg-black/10 dark:bg-white/10 px-1 rounded">SMTP_HOST</code>, <code className="bg-black/10 dark:bg-white/10 px-1 rounded">SMTP_PORT</code>, <code className="bg-black/10 dark:bg-white/10 px-1 rounded">SMTP_FROM</code>, and if needed <code className="bg-black/10 dark:bg-white/10 px-1 rounded">SMTP_USER</code>/<code className="bg-black/10 dark:bg-white/10 px-1 rounded">SMTP_PASS</code>.</li>
                    <li>Run the backend: <code className="bg-black/10 dark:bg-white/10 px-1 rounded">cd server && npm run dev</code> (or <code className="bg-black/10 dark:bg-white/10 px-1 rounded">node index.js</code>).</li>
                    <li>In project root <code className="bg-black/10 dark:bg-white/10 px-1 rounded">.env</code> add: <code className="block mt-1 bg-black/10 dark:bg-white/10 p-2 rounded text-xs overflow-x-auto">VITE_REMINDER_API_URL=/api/reminders</code></li>
                    <li>Restart the frontend (<code className="bg-black/10 dark:bg-white/10 px-1 rounded">npm run dev</code>).</li>
                  </ol>
                  <p className="font-medium mt-2">Option B — EmailJS (frontend)</p>
                  <ol className="list-decimal list-inside space-y-1 ml-1">
                    <li>Sign up at <a href="https://www.emailjs.com/" target="_blank" rel="noopener noreferrer" className="underline font-medium">emailjs.com</a> (free tier available).</li>
                    <li>Add an email service and create a template with variables: <code className="bg-black/10 dark:bg-white/10 px-1 rounded">to_email</code>, <code className="bg-black/10 dark:bg-white/10 px-1 rounded">reminder_title</code>, <code className="bg-black/10 dark:bg-white/10 px-1 rounded">reminder_date</code>, <code className="bg-black/10 dark:bg-white/10 px-1 rounded">reminder_type</code>, <code className="bg-black/10 dark:bg-white/10 px-1 rounded">message</code>.</li>
                    <li>In project root <code className="bg-black/10 dark:bg-white/10 px-1 rounded">.env</code> add: <code className="block mt-1 bg-black/10 dark:bg-white/10 p-2 rounded text-xs overflow-x-auto">VITE_EMAILJS_PUBLIC_KEY=...<br />VITE_EMAILJS_SERVICE_ID=...<br />VITE_EMAILJS_TEMPLATE_ID=...</code></li>
                    <li>Restart the dev server.</li>
                  </ol>
                </div>
              )}

              {reminderSendStatus && (
                <div className={`mb-4 p-3 rounded-lg text-sm ${reminderSendStatus.type === 'sending' ? 'bg-[var(--border)] text-[var(--fg)]' : reminderSendStatus.type === 'sent' ? 'bg-green-500/20 text-green-700 dark:text-green-300 border border-green-500/40' : 'bg-red-500/20 text-red-700 dark:text-red-300 border border-red-500/40'}`}>
                  {reminderSendStatus.type === 'sending' && 'Sending reminder…'}
                  {reminderSendStatus.type === 'sent' && reminderSendStatus.message}
                  {reminderSendStatus.type === 'error' && `Failed: ${reminderSendStatus.message}`}
                </div>
              )}

              <div className="mb-6">
                <label htmlFor="reminder-email" className="block text-sm font-medium text-[var(--fg)] mb-1">
                  Email for reminders
                </label>
                <input
                  id="reminder-email"
                  type="email"
                  placeholder="your@email.com"
                  value={reminderEmail}
                  onChange={(e) => {
                    setReminderEmail(e.target.value);
                    if (reminderEmailError) setReminderEmailError('');
                  }}
                  onBlur={() => {
                    if (reminderEmail.trim() && !isValidEmail(reminderEmail)) setReminderEmailError('Please enter a valid email address.');
                    else if (!reminderEmail.trim()) setReminderEmailError('');
                  }}
                  className={`w-full max-w-md px-3 py-2 rounded-lg border bg-[var(--bg)] text-[var(--fg)] ${reminderEmailError ? 'border-red-500' : 'border-[var(--border)]'
                    }`}
                />
                {reminderEmailError && (
                  <p className="mt-1 text-sm text-red-500 dark:text-red-400">{reminderEmailError}</p>
                )}
              </div>
              <ul className="space-y-3">
                {reminders.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[var(--bg)] border border-[var(--border)]"
                  >
                    <div>
                      <span className="font-semibold text-[var(--fg)]">{r.title}</span>
                      <span className={`ml-2 px-2 py-0.5 rounded text-xs ${r.type === 'exam' ? 'bg-red-500/20 text-red-600 dark:text-red-400' : 'bg-blue-500/20 text-blue-600 dark:text-blue-400'}`}>
                        {r.type}
                      </span>
                    </div>
                    <span className="text-[var(--muted)] text-sm">{r.date}</span>
                    {(() => {
                      const cooldownMs = getReminderCooldownMs(r);
                      const cooldownOk = canSendReminder(r);
                      const emailOk = isValidEmail(reminderEmail.trim());
                      const canSend = cooldownOk && emailOk;
                      return (
                        <button
                          onClick={() => handleSendReminder(r.id)}
                          disabled={!cooldownOk}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium ${canSend ? 'bg-[#0d9488] text-white hover:opacity-90' : 'bg-[var(--border)] text-[var(--muted)] cursor-not-allowed'
                            }`}
                          title={!emailOk ? 'Enter a valid email above to send reminders' : ''}
                        >
                          {!cooldownOk ? `Wait ${formatCooldown(cooldownMs)}` : !emailOk ? 'Add email to send' : r.reminderSentAt ? 'Send reminder again' : 'Send reminder'}
                        </button>
                      );
                    })()}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg">
              <h3 className="text-lg font-bold mb-3 text-[var(--fg)]">Add reminder</h3>
              <form onSubmit={handleAddReminder} className="flex flex-col sm:flex-row gap-3 flex-wrap">
                <input
                  type="text"
                  placeholder="Title (e.g. Physics Final)"
                  value={newReminder.title}
                  onChange={(e) => setNewReminder((p) => ({ ...p, title: e.target.value }))}
                  className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                />
                <input
                  type="date"
                  value={newReminder.date}
                  onChange={(e) => setNewReminder((p) => ({ ...p, date: e.target.value }))}
                  className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                />
                <select
                  value={newReminder.type}
                  onChange={(e) => setNewReminder((p) => ({ ...p, type: e.target.value }))}
                  className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                >
                  <option value="exam">Exam</option>
                  <option value="deadline">Deadline</option>
                </select>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#0d9488] text-white font-semibold hover:opacity-90">
                  Add
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'office-hours' && (
          <div className="space-y-6">
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg">
              <h2 className="text-xl sm:text-2xl font-bold mb-2 text-[var(--fg)]">Book office hours with teachers</h2>
              <p className="text-[var(--muted)] text-sm mb-6">Choose a teacher and an available slot to book. Schedule colors match the calendar.</p>
              <div className="space-y-6">
                {teachers.map((t) => (
                  <div key={t.id} className="p-4 rounded-xl bg-[var(--bg)] border-l-4 border-[var(--border)]" style={{ borderLeftColor: t.color }}>
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: t.color }} />
                      <span className="font-bold text-[var(--fg)]">{t.name}</span>
                      <span className="text-sm text-[var(--muted)]">— {t.subject}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {t.slots.map((slot) => (
                        <button
                          key={slot}
                          onClick={() => handleBookOfficeHours(t.id, slot)}
                          disabled={isSlotBooked(t.id, slot)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isSlotBooked(t.id, slot)
                              ? 'bg-[var(--border)] text-[var(--muted)] cursor-not-allowed'
                              : 'text-white hover:opacity-90'
                            }`}
                          style={!isSlotBooked(t.id, slot) ? { backgroundColor: t.color } : {}}
                        >
                          {slot} {isSlotBooked(t.id, slot) ? '✓ Booked' : 'Book'}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg">
              <h3 className="text-lg font-bold mb-3 text-[var(--fg)]">Add new teacher</h3>
              <p className="text-[var(--muted)] text-sm mb-4">Add a teacher with schedule color for the shared calendar.</p>
              <form onSubmit={handleAddTeacher} className="flex flex-col gap-3 max-w-xl">
                <div className="flex flex-wrap gap-3 items-end">
                  <label className="flex-1 min-w-[140px]">
                    <span className="block text-sm font-medium text-[var(--fg)] mb-1">Name</span>
                    <input
                      type="text"
                      placeholder="Dr. Jane Smith"
                      value={newTeacher.name}
                      onChange={(e) => setNewTeacher((p) => ({ ...p, name: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                    />
                  </label>
                  <label className="flex-1 min-w-[140px]">
                    <span className="block text-sm font-medium text-[var(--fg)] mb-1">Subject</span>
                    <input
                      type="text"
                      placeholder="Physics"
                      value={newTeacher.subject}
                      onChange={(e) => setNewTeacher((p) => ({ ...p, subject: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-3 items-end">
                  <label className="flex-1 min-w-[200px]">
                    <span className="block text-sm font-medium text-[var(--fg)] mb-1">Office hours (comma-separated)</span>
                    <input
                      type="text"
                      placeholder="Mon 2-4 PM, Wed 10-12 PM"
                      value={newTeacher.slotsText}
                      onChange={(e) => setNewTeacher((p) => ({ ...p, slotsText: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                    />
                  </label>
                  <label>
                    <span className="block text-sm font-medium text-[var(--fg)] mb-1">Schedule color</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={newTeacher.color}
                        onChange={(e) => setNewTeacher((p) => ({ ...p, color: e.target.value }))}
                        className="w-10 h-10 rounded border border-[var(--border)] cursor-pointer bg-transparent"
                      />
                      <select
                        value={newTeacher.color}
                        onChange={(e) => setNewTeacher((p) => ({ ...p, color: e.target.value }))}
                        className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                      >
                        {TEACHER_COLORS.map((hex) => (
                          <option key={hex} value={hex}>{hex}</option>
                        ))}
                      </select>
                    </div>
                  </label>
                </div>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#0d9488] text-white font-semibold hover:opacity-90 w-fit">
                  Add teacher
                </button>
              </form>
            </div>
            {bookings.length > 0 && (
              <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg">
                <h3 className="text-lg font-bold mb-3 text-[var(--fg)]">Your bookings</h3>
                <ul className="space-y-2">
                  {bookings.map((b) => (
                    <li key={b.id} className="text-[var(--fg)]">
                      {b.teacherName} — {b.slot}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="mt-12">
          <RelatedTools currentToolHref="/google-calender" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              The Future of Time Management: How an AI Google Calendar Transforms Your Productivity
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Time is your most valuable asset, yet managing it often feels like a full-time job. Between back-and-forth email threads to find an open meeting slot, constant schedule changes, double bookings, and zero time left for actual heads-down work, maintaining a personal calendar planner quickly becomes an exhausting administrative burden.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              An AI Google Calendar changes the game. By integrating artificial intelligence, natural language processing, and smart time-blocking algorithms with Google Workspace, an AI calendar assistant transforms a static daily schedule planner into a dynamic, automated productivity command center.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              What Is an AI Google Calendar?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An AI Google Calendar is an intelligent scheduling tool that connects directly to your digital calendar to automate event creation, resolve conflicts, and optimize your work schedule.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of manually editing fields, dragging event blocks, or emailing back and forth to align schedules, an AI-powered calendar assistant acts as a smart meeting planner. It understands natural language commands, reads incoming emails or meeting requests, automatically blocks deep work time, and reschedules events on the fly when priorities shift.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              How It Works in 4 Simple Steps
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-6 font-medium">
              [ Input or Command ] ➔ [ Smart Context Analysis ] ➔ [ Auto-Scheduling &amp; Optimization ] ➔ [ Sync &amp; Protect ]
            </p>
            <ol className="list-decimal list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Natural Input:</strong> Simply speak, type a prompt into your schedule planner (e.g., "Schedule a 45-minute project review with Alex next week and block 2 hours of focus time tomorrow morning"), or forward an email thread/ticket.</li>
              <li><strong>Context &amp; Availability Analysis:</strong> The AI scans your existing online calendar, checks attendee availability, respects set working hours, and factors in buffer times between calls.</li>
              <li><strong>Automated Scheduling &amp; Conflict Resolution:</strong> The AI meeting schedule planner finds the optimal slot for all parties, automatically resolves overlapping commitments, and places time blocks on your schedule.</li>
              <li><strong>Real-Time Sync &amp; Adaptation:</strong> Your online calendar planner updates across all mobile and desktop devices instantly. If plans change, the AI dynamically shifts lower-priority tasks on your task calendar to protect your core workflow.</li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Key Features &amp; Capabilities
            </h2>
            <ul className="list-disc list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Natural Language Event Creation:</strong> Type or dictate plain English commands like "Lunch with Sarah on Friday at 1 PM" to create fully populated event calendar entries in seconds.</li>
              <li><strong>Dynamic Focus Time Protection:</strong> Automatically reserves distraction-free time blocks for deep work and auto-declines conflicting meeting requests during critical windows.</li>
              <li><strong>Smart Back-and-Forth Coordination:</strong> Proposes intelligent meeting slots to internal and external partners using an automated online event planner without manual back-and-forth email exchanges.</li>
              <li><strong>Automated Buffer &amp; Travel Time:</strong> Automatically schedules rest breaks, prep periods, and travel buffers before and after key meetings to eliminate context switching and fatigue.</li>
              <li><strong>Cross-Calendar Sync:</strong> Connects your personal calendar and professional Google Calendars to prevent double-booking while preserving privacy.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Who Benefits from an AI Google Calendar?
            </h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">User Group</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Primary Benefit</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Executives & Managers', 'Automates heavy cross-team coordination, eliminates double-bookings, and functions as an automated meeting planner for high-level schedule allocation.'],
                    ['Sales & Client Teams', 'Shortens booking cycles, automatically handles timezone conversions, and converts prospective calls into scheduled online calendar entries faster.'],
                    ['Software Engineers & Creators', 'Defends uninterrupted focus blocks for deep work on their daily schedule planner and protects concentration from continuous meeting interruptions.'],
                    ['Freelancers & Consultants', 'Syncs work and personal calendar planner setups, balances client project load, and ensures accurate time tracking without manual effort.']
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                      <td className="py-3 px-4 sm:px-6 font-semibold text-sm sm:text-base whitespace-nowrap">{row[0]}</td>
                      <td className="py-3 px-4 sm:px-6 opacity-80 text-sm sm:text-base">{row[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Security &amp; Privacy First
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              When connecting artificial intelligence to your free online calendar or enterprise Google Workspace calendar, data privacy and security are critical considerations. Essential enterprise features include:
            </p>
            <ul className="list-disc list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>OAuth 2.0 &amp; Google Workspace Compliance:</strong> Secure, token-based authentication that keeps your Google account credentials private.</li>
              <li><strong>Zero-Data Retention for AI Training:</strong> Ensures your private meeting titles, descriptions, attendee lists, and event planning calendar entries are never used to train public LLM models.</li>
              <li><strong>Human-in-the-Loop Controls:</strong> Flexible permission levels allowing you to review and approve AI scheduling suggestions before changes are written to your calendar planner grid.</li>
              <li><strong>SOC 2 Type II &amp; ISO 27001 Certification:</strong> Strict data encryption standards in transit and at rest.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Take Control of Your Workday
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              An AI Google Calendar isn't about packing more meetings into your day—it's about protecting your time so you can focus on what truly matters. By taking the friction out of planning, resolving conflicts instantly, and acting as a central digital calendar, an AI calendar assistant gives you back hours of administrative time every single week.
            </p>
          </section>
        </div>



        <div className="mt-12">
          <Disqus identifier="google-calendar" title="Class Calendar – Schedules & Reminders" />
        </div>
      </div>

      <footer className="text-center py-6 sm:py-8 text-[var(--muted)] text-xs sm:text-sm border-t border-[var(--border)] mt-8">
        <p>
          <Link to="/" className="text-[var(--accent)] no-underline hover:underline">
            Back to ToolKit Pro
          </Link>
        </p>
      </footer>
    </div>
  );
};

export default GoogleCalender;
