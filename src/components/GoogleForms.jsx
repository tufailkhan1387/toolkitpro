import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiUrl } from '../lib/api';
import { FaStar, FaRegStar } from 'react-icons/fa';
import RelatedTools from './RelatedTools';
import Disqus from './Disqus';
import AttendanceSubmission from './AttendanceSubmission';

const FORMS_STORAGE_KEY = 'toolkit_google_forms_data';

const loadFormsStored = () => {
  try {
    const raw = localStorage.getItem(FORMS_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
};

const saveFormsStored = (data) => {
  try {
    localStorage.setItem(FORMS_STORAGE_KEY, JSON.stringify(data));
  } catch (_) { }
};

// Migrate old single-quiz storage to quizzes array
const normalizeQuizzes = (stored) => {
  if (stored?.quizzes?.length) return stored.quizzes;
  if (stored?.quizTitle != null || stored?.quizQuestions?.length) {
    const title = stored.quizTitle ?? '';
    const questions = Array.isArray(stored.quizQuestions) ? stored.quizQuestions : [];
    if (title || questions.length) {
      return [{ id: Date.now(), title: title || 'Untitled Quiz', questions }];
    }
  }
  return [];
};

const DEFAULT_EVENT_FIELDS = [{ id: 1, label: 'Full Name', type: 'text', required: true }, { id: 2, label: 'Email', type: 'email', required: true }];

const GoogleForms = () => {
  const stored = loadFormsStored();
  const initialQuizzes = normalizeQuizzes(stored);
  const [activeTab, setActiveTab] = useState('quizzes');
  const [quizzes, setQuizzes] = useState(initialQuizzes);
  const [selectedQuizId, setSelectedQuizId] = useState(stored?.selectedQuizId ?? (initialQuizzes[0]?.id ?? null));
  const [newQuestion, setNewQuestion] = useState({ text: '', type: 'mcq', options: ['', ''], correctIndex: 0 });
  const [quizMode, setQuizMode] = useState('create');
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizScore, setQuizScore] = useState(null);
  const [feedbackTitle, setFeedbackTitle] = useState(stored?.feedbackTitle ?? '');
  const [feedbackQuestions, setFeedbackQuestions] = useState(stored?.feedbackQuestions ?? []);
  const [newFeedbackQ, setNewFeedbackQ] = useState({ text: '', type: 'rating', required: true });
  const [feedbackResponses, setFeedbackResponses] = useState(stored?.feedbackResponses ?? []);
  const [feedbackValues, setFeedbackValues] = useState({});
  const [feedbackAuthorName, setFeedbackAuthorName] = useState('');
  const [feedbackQuizId, setFeedbackQuizId] = useState(stored?.feedbackQuizId ?? null);
  const [feedbackFilterQuizId, setFeedbackFilterQuizId] = useState(null);
  const [feedbackCourseFilter, setFeedbackCourseFilter] = useState(null);

  const [eventTitle, setEventTitle] = useState(stored?.eventTitle ?? '');
  const [eventDate, setEventDate] = useState(stored?.eventDate ?? '');
  const [eventFields, setEventFields] = useState(stored?.eventFields ?? DEFAULT_EVENT_FIELDS);
  const [eventRegistrations, setEventRegistrations] = useState(stored?.eventRegistrations ?? []);
  const [regFormData, setRegFormData] = useState({});
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    fetch(apiUrl('/attendance/courses'))
      .then((r) => r.json())
      .then((d) => d.courses && setCourses(d.courses))
      .catch(() => { });
  }, []);

  const persist = useCallback(() => {
    saveFormsStored({
      quizzes,
      selectedQuizId,
      feedbackTitle,
      feedbackQuestions,
      feedbackResponses,
      feedbackQuizId,
      eventTitle,
      eventDate,
      eventFields,
      eventRegistrations,
    });
  }, [quizzes, selectedQuizId, feedbackTitle, feedbackQuestions, feedbackResponses, feedbackQuizId, eventTitle, eventDate, eventFields, eventRegistrations]);

  useEffect(() => { persist(); }, [persist]);

  // Set meta tags
  useEffect(() => {
    document.title = 'Free Online Form Builder: Create Forms Easily';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Use a free online form builder to create surveys, contact forms, and polls in minutes. Simple, fast, and easy to customize.';
    if (metaDescription) {
      metaDescription.setAttribute('content', description);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description;
      document.getElementsByTagName('head')[0].appendChild(meta);
    }
  }, []);

  const selectedQuiz = quizzes.find((q) => q.id === selectedQuizId) ?? null;
  const selectedQuizQuestions = selectedQuiz?.questions ?? [];

  const updateSelectedQuizTitle = (title) => {
    setQuizzes((prev) => prev.map((q) => (q.id === selectedQuizId ? { ...q, title } : q)));
  };

  const createNewQuiz = () => {
    const id = Date.now();
    setQuizzes((prev) => [...prev, { id, title: 'New Quiz', questions: [], courseId: null, courseName: null }]);
    setSelectedQuizId(id);
  };

  const updateSelectedQuizCourse = (courseId, courseName) => {
    setQuizzes((prev) => prev.map((q) => (q.id === selectedQuizId ? { ...q, courseId: courseId || null, courseName: courseName || null } : q)));
  };

  const deleteQuiz = (quizId) => {
    setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
    if (selectedQuizId === quizId) {
      const remaining = quizzes.filter((q) => q.id !== quizId);
      setSelectedQuizId(remaining[0]?.id ?? null);
    }
  };

  const deleteQuestion = (quizId, questionId) => {
    setQuizzes((prev) =>
      prev.map((q) =>
        q.id === quizId ? { ...q, questions: q.questions.filter((qu) => qu.id !== questionId) } : q
      )
    );
  };

  // ---- QUIZZES ----
  const addQuizQuestion = (e) => {
    e.preventDefault();
    if (!selectedQuizId) return;
    if (!newQuestion.text.trim()) return;
    const opts = newQuestion.options.filter((o) => o.trim());
    if (newQuestion.type === 'mcq' && opts.length < 2) return;
    const q = {
      id: Date.now(),
      text: newQuestion.text.trim(),
      type: newQuestion.type,
      options: newQuestion.type === 'mcq' ? opts : ['True', 'False'],
      correctIndex: newQuestion.type === 'truefalse' ? (newQuestion.correctIndex >= 0 && newQuestion.correctIndex <= 1 ? newQuestion.correctIndex : 0) : Math.min(newQuestion.correctIndex, opts.length - 1),
    };
    setQuizzes((prev) =>
      prev.map((quiz) =>
        quiz.id === selectedQuizId ? { ...quiz, questions: [...quiz.questions, q] } : quiz
      )
    );
    setNewQuestion({ text: '', type: 'mcq', options: ['', ''], correctIndex: 0 });
  };

  const updateOption = (idx, val) => {
    const opts = [...newQuestion.options];
    opts[idx] = val;
    if (idx === opts.length - 1 && val.trim()) opts.push('');
    setNewQuestion((p) => ({ ...p, options: opts }));
  };

  const gradeQuiz = () => {
    const questions = selectedQuizQuestions;
    let correct = 0;
    questions.forEach((q, i) => {
      const ans = quizAnswers[i];
      if (ans !== undefined && String(ans) === String(q.correctIndex)) correct++;
    });
    setQuizScore({ correct, total: questions.length, percent: questions.length ? Math.round((correct / questions.length) * 100) : 0 });
    setQuizMode('results');
  };

  const resetQuiz = () => {
    setQuizMode('take');
    setQuizAnswers({});
    setQuizScore(null);
  };

  // ---- FEEDBACK ----
  const addFeedbackQuestion = (e) => {
    e.preventDefault();
    if (!newFeedbackQ.text.trim()) return;
    setFeedbackQuestions((prev) => [...prev, { id: Date.now(), ...newFeedbackQ, text: newFeedbackQ.text.trim() }]);
    setNewFeedbackQ({ text: '', type: 'rating', required: true });
  };

  const removeFeedbackQuestion = (id) => {
    setFeedbackQuestions((prev) => prev.filter((q) => q.id !== id));
    setFeedbackValues((prev) => {
      const q = feedbackQuestions.find((x) => x.id === id);
      if (!q?.text) return prev;
      const next = { ...prev };
      delete next[q.text];
      return next;
    });
  };

  const removeFeedbackResponse = (id) => {
    setFeedbackResponses((prev) => prev.filter((r) => r.id !== id));
  };

  const submitFeedback = (e) => {
    e.preventDefault();
    const selectedQuizForFeedback = feedbackQuizId ? quizzes.find((q) => q.id === feedbackQuizId) : null;
    const entry = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      ...(selectedQuizForFeedback && { quizId: selectedQuizForFeedback.id, quizTitle: selectedQuizForFeedback.title }),
      ...(feedbackAuthorName.trim() && { 'Name (person writing feedback)': feedbackAuthorName.trim() }),
      ...feedbackValues,
    };
    setFeedbackResponses((prev) => [...prev, entry]);
    setFeedbackValues({});
    setFeedbackAuthorName('');
  };

  // ---- EVENTS ----
  const addEventField = () => {
    setEventFields((prev) => [...prev, { id: Date.now(), label: 'New Field', type: 'text', required: false }]);
  };

  const updateEventField = (id, updates) => {
    setEventFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  };

  const removeEventField = (id) => {
    setEventFields((prev) => prev.filter((f) => f.id !== id));
  };

  const submitRegistration = (e) => {
    e.preventDefault();
    const byLabel = {};
    eventFields.forEach((f) => { byLabel[f.label] = regFormData[f.id] || ''; });
    const reg = { id: Date.now(), eventTitle, eventDate, ...byLabel };
    setEventRegistrations((prev) => [...prev, reg]);
    setRegFormData({});
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#4285f4] to-[#34a853] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📋</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Free Online Form Builder
        </h1>

      </div>

      <div className="flex-1 w-full max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 min-w-0">
        <div className="flex flex-wrap gap-2 mb-6 border-b border-[var(--border)] pb-4">
          {['attendance', 'quizzes', 'feedback', 'events'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-semibold capitalize transition-colors ${activeTab === tab
                  ? 'bg-[#4285f4] text-white'
                  : 'bg-[var(--card-bg)] text-[var(--fg)] border border-[var(--border)] hover:bg-[var(--border)]'
                }`}
            >
              {tab === 'attendance' && '✅ Attendance & Submissions'}
              {tab === 'quizzes' && '📝 Quizzes & Tests'}
              {tab === 'feedback' && '💬 Feedback'}
              {tab === 'events' && '📅 Event Registration'}
            </button>
          ))}
        </div>

        {/* ATTENDANCE & SUBMISSIONS TAB - built-in form + teacher dashboard */}
        {activeTab === 'attendance' && <AttendanceSubmission />}

        {/* QUIZZES TAB */}
        {activeTab === 'quizzes' && (
          <div className="space-y-6">
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 text-[var(--fg)]">
                Quizzes & Tests with Auto-Grading
              </h2>
              <p className="text-[var(--muted)] mb-4">
                Create multiple choice or true/false quizzes. Students take the quiz and get instant auto-graded results.
              </p>

              {quizMode === 'create' && (
                <>
                  <div className="mb-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={createNewQuiz}
                      className="px-4 py-2 rounded-lg bg-[#34a853] text-white font-semibold hover:opacity-90"
                    >
                      + New Quiz
                    </button>
                  </div>

                  <div className="mb-6 space-y-1">
                    <label className="block font-medium text-[var(--fg)] mb-2">Your quizzes</label>
                    {quizzes.length === 0 ? (
                      <p className="text-sm text-[var(--muted)]">No quizzes yet. Click &quot;+ New Quiz&quot; to create one.</p>
                    ) : (
                      <ul className="space-y-0 border border-[var(--border)] rounded-lg overflow-hidden bg-[var(--bg)]">
                        {quizzes.map((quiz) => {
                          const isExpanded = selectedQuizId === quiz.id;
                          const questionCount = quiz.questions?.length ?? 0;
                          return (
                            <li key={quiz.id} className="border-b border-[var(--border)] last:border-b-0">
                              <button
                                type="button"
                                onClick={() => setSelectedQuizId(isExpanded ? null : quiz.id)}
                                className="w-full flex items-center gap-2 px-4 py-3 text-left font-medium text-[var(--fg)] hover:bg-[var(--border)] transition-colors"
                              >
                                <span className="text-[var(--muted)] shrink-0 transition-transform" aria-hidden>
                                  {isExpanded ? '▼' : '▶'}
                                </span>
                                <span className="flex-1">{quiz.title || 'Untitled Quiz'}{quiz.courseName ? ` — ${quiz.courseName}` : ''}</span>
                                <span className="text-sm text-[var(--muted)]">({questionCount} {questionCount === 1 ? 'question' : 'questions'})</span>
                              </button>
                              {isExpanded && (
                                <div className="px-4 pb-4 pt-1 bg-[var(--card-bg)] border-t border-[var(--border)]">
                                  <div className="mb-4">
                                    <label className="block font-medium text-[var(--fg)] mb-1">Quiz Title</label>
                                    <input
                                      type="text"
                                      value={quiz.title}
                                      onChange={(e) => updateSelectedQuizTitle(e.target.value)}
                                      placeholder="e.g., Chapter 5 Math Quiz"
                                      className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                                    />
                                  </div>
                                  <div className="mb-4">
                                    <label className="block font-medium text-[var(--fg)] mb-1">Course</label>
                                    <select
                                      value={quiz.courseId ?? ''}
                                      onChange={(e) => {
                                        const c = courses.find((x) => x.id === Number(e.target.value));
                                        updateSelectedQuizCourse(c ? c.id : null, c ? c.name : null);
                                      }}
                                      className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                                    >
                                      <option value="">— No course —</option>
                                      {courses.map((c) => (
                                        <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                                      ))}
                                    </select>
                                    <p className="text-xs text-[var(--muted)] mt-1">Courses are added in Teacher Dashboard (Attendance tab).</p>
                                  </div>

                                  {questionCount > 0 ? (
                                    <div className="mb-4">
                                      <h3 className="font-semibold text-[var(--fg)] mb-2">Questions ({questionCount})</h3>
                                      <ul className="space-y-2 text-[var(--fg)]">
                                        {quiz.questions.map((q, i) => (
                                          <li key={q.id} className="flex items-start gap-2 list-decimal list-inside">
                                            <span className="flex-1">{q.text}</span>
                                            <button
                                              type="button"
                                              onClick={() => deleteQuestion(quiz.id, q.id)}
                                              className="shrink-0 text-red-500 hover:underline text-sm font-medium"
                                              title="Delete question"
                                            >
                                              Delete
                                            </button>
                                          </li>
                                        ))}
                                      </ul>
                                      <div className="mt-3">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (window.confirm('Delete this entire quiz? This cannot be undone.')) deleteQuiz(quiz.id);
                                          }}
                                          className="text-red-600 hover:underline text-sm font-semibold"
                                        >
                                          Delete this quiz
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="mb-4">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (window.confirm('Delete this quiz? This cannot be undone.')) deleteQuiz(quiz.id);
                                        }}
                                        className="text-red-600 hover:underline text-sm font-semibold"
                                      >
                                        Delete this quiz
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <form onSubmit={addQuizQuestion} className="space-y-4 p-4 bg-[var(--bg)] rounded-lg border border-[var(--border)]">
                    <h4 className="font-semibold text-[var(--fg)]">Add Question {selectedQuiz && <span className="text-[var(--muted)] font-normal">(to {selectedQuiz.title || 'this quiz'})</span>}</h4>
                    {!selectedQuizId && (
                      <p className="text-sm text-[var(--muted)]">Select a quiz above or create a new one to add questions.</p>
                    )}
                    <div>
                      <label className="block text-sm text-[var(--fg)] mb-1">Question</label>
                      <input
                        type="text"
                        value={newQuestion.text}
                        onChange={(e) => setNewQuestion((p) => ({ ...p, text: e.target.value }))}
                        placeholder="Enter question text"
                        className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] text-[var(--fg)]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-[var(--fg)] mb-1">Type</label>
                      <select
                        value={newQuestion.type}
                        onChange={(e) => setNewQuestion((p) => ({ ...p, type: e.target.value, options: e.target.value === 'truefalse' ? ['True', 'False'] : ['', ''] }))}
                        className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] text-[var(--fg)]"
                      >
                        <option value="mcq">Multiple Choice</option>
                        <option value="truefalse">True / False</option>
                      </select>
                    </div>
                    {newQuestion.type === 'mcq' && (
                      <div>
                        <label className="block text-sm text-[var(--fg)] mb-1">Options (first = A, second = B, etc.) — select correct below</label>
                        {newQuestion.options.map((opt, i) => (
                          <input
                            key={i}
                            type="text"
                            value={opt}
                            onChange={(e) => updateOption(i, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + i)}`}
                            className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] text-[var(--fg)] mb-2"
                          />
                        ))}
                        <label className="block text-sm text-[var(--fg)] mt-2">Correct option index (0 = first)</label>
                        <input
                          type="number"
                          min="0"
                          max={Math.max(0, newQuestion.options.filter((o) => o.trim()).length - 1)}
                          value={newQuestion.correctIndex}
                          onChange={(e) => setNewQuestion((p) => ({ ...p, correctIndex: parseInt(e.target.value) || 0 }))}
                          className="w-24 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] text-[var(--fg)]"
                        />
                      </div>
                    )}
                    {newQuestion.type === 'truefalse' && (
                      <div>
                        <label className="block text-sm text-[var(--fg)] mb-1">Correct answer</label>
                        <select
                          value={newQuestion.correctIndex}
                          onChange={(e) => setNewQuestion((p) => ({ ...p, correctIndex: parseInt(e.target.value) }))}
                          className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] text-[var(--fg)]"
                        >
                          <option value="0">True</option>
                          <option value="1">False</option>
                        </select>
                      </div>
                    )}
                    <button type="submit" disabled={!selectedQuizId} className="px-4 py-2 rounded-lg bg-[#4285f4] text-white font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed">
                      Add Question
                    </button>
                  </form>

                  {selectedQuiz && selectedQuizQuestions.length > 0 && (
                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => setQuizMode('take')}
                        className="px-6 py-3 rounded-lg bg-[#34a853] text-white font-semibold hover:opacity-90"
                      >
                        Take Quiz
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('Clear all questions in this quiz? Title will be kept.')) {
                            setQuizzes((prev) =>
                              prev.map((q) => (q.id === selectedQuizId ? { ...q, questions: [] } : q))
                            );
                          }
                        }}
                        className="px-6 py-3 rounded-lg border border-[var(--border)] text-[var(--fg)] font-semibold hover:bg-[var(--border)]"
                      >
                        Clear questions (this quiz)
                      </button>
                    </div>
                  )}
                </>
              )}

              {quizMode === 'take' && selectedQuizQuestions.length > 0 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-[var(--fg)]">{selectedQuiz?.title || 'Quiz'}</h3>
                  {selectedQuizQuestions.map((q, i) => (
                    <div key={q.id} className="p-4 rounded-lg border border-[var(--border)] bg-[var(--bg)]">
                      <p className="font-medium text-[var(--fg)] mb-3">{i + 1}. {q.text}</p>
                      <div className="space-y-2">
                        {q.options.map((opt, j) => (
                          <label key={j} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name={`q${i}`}
                              checked={quizAnswers[i] === j}
                              onChange={() => setQuizAnswers((prev) => ({ ...prev, [i]: j }))}
                              className="text-[#4285f4]"
                            />
                            <span className="text-[var(--fg)]">{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={gradeQuiz}
                    className="px-6 py-3 rounded-lg bg-[#34a853] text-white font-semibold hover:opacity-90"
                  >
                    Submit & Grade
                  </button>
                </div>
              )}

              {quizMode === 'results' && quizScore !== null && (
                <div className="text-center p-6 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <div className="text-5xl mb-2">🎉</div>
                  <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Quiz Complete</h3>
                  <p className="text-3xl font-extrabold text-[#34a853]">
                    {quizScore.correct}/{quizScore.total} ({quizScore.percent}%)
                  </p>
                  <button
                    onClick={resetQuiz}
                    className="mt-4 px-6 py-2 rounded-lg bg-[#4285f4] text-white font-semibold hover:opacity-90"
                  >
                    Retake Quiz
                  </button>
                  <button
                    onClick={() => { setQuizMode('create'); setQuizScore(null); setQuizAnswers({}); }}
                    className="mt-4 ml-3 px-6 py-2 rounded-lg border border-[var(--border)] text-[var(--fg)] font-semibold hover:bg-[var(--border)]"
                  >
                    Back to Create
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* FEEDBACK TAB */}
        {activeTab === 'feedback' && (
          <div className="space-y-6">
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 text-[var(--fg)]">
                Collect Feedback from Students
              </h2>
              <p className="text-[var(--muted)] mb-4">
                Select a quiz to give feedback on. Your feedback will be saved for that quiz.
              </p>

              <div className="mb-4">
                <label className="block font-medium text-[var(--fg)] mb-1">Filter by course (optional)</label>
                <select
                  value={feedbackCourseFilter ?? ''}
                  onChange={(e) => setFeedbackCourseFilter(e.target.value ? Number(e.target.value) : null)}
                  className="w-full max-w-md px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                >
                  <option value="">All courses</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                  ))}
                </select>
              </div>
              <div className="mb-6">
                <label className="block font-medium text-[var(--fg)] mb-1">Select quiz to give feedback on</label>
                <select
                  value={feedbackQuizId ?? ''}
                  onChange={(e) => setFeedbackQuizId(e.target.value ? Number(e.target.value) : null)}
                  className="w-full max-w-md px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                >
                  <option value="">— Choose a quiz —</option>
                  {quizzes
                    .filter((q) => !feedbackCourseFilter || q.courseId === feedbackCourseFilter)
                    .map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.title || 'Untitled Quiz'}{q.courseName ? ` — ${q.courseName}` : ''}
                      </option>
                    ))}
                </select>
                {quizzes.length === 0 && (
                  <p className="text-sm text-[var(--muted)] mt-1">No quizzes yet. Create quizzes in the &quot;Quizzes & Tests&quot; tab first.</p>
                )}
                {quizzes.length > 0 && feedbackCourseFilter && quizzes.filter((q) => q.courseId === feedbackCourseFilter).length === 0 && (
                  <p className="text-sm text-[var(--muted)] mt-1">No quizzes in this course. Assign a course to quizzes in Quizzes & Tests.</p>
                )}
              </div>

              <div className="mb-4">
                <label className="block font-medium text-[var(--fg)] mb-1">Feedback Form Title</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={feedbackTitle}
                    onChange={(e) => setFeedbackTitle(e.target.value)}
                    placeholder="e.g., Course Materials Feedback - Module 3"
                    className="flex-1 px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                  />
                  <button
                    type="button"
                    onClick={() => setFeedbackTitle('')}
                    className="px-3 py-2 rounded-lg border border-[var(--border)] text-[var(--fg)] text-sm font-medium hover:bg-[var(--border)] shrink-0"
                  >
                    Remove title
                  </button>
                </div>
              </div>

              {feedbackQuestions.length > 0 && (
                <div className="mb-4">
                  <h4 className="font-semibold text-[var(--fg)] mb-2">Feedback questions</h4>
                  <ul className="space-y-2 mb-3">
                    {feedbackQuestions.map((q) => (
                      <li key={q.id} className="flex items-center justify-between gap-2 py-2 px-3 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                        <span className="text-[var(--fg)] truncate">{q.text}</span>
                        <span className="text-xs text-[var(--muted)] shrink-0">({q.type === 'rating' ? '1-5 Rating' : 'Text'})</span>
                        <button
                          type="button"
                          onClick={() => removeFeedbackQuestion(q.id)}
                          className="text-red-500 hover:underline text-sm font-medium shrink-0"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <form onSubmit={addFeedbackQuestion} className="flex gap-3 mb-6">
                <input
                  type="text"
                  value={newFeedbackQ.text}
                  onChange={(e) => setNewFeedbackQ((p) => ({ ...p, text: e.target.value }))}
                  placeholder="Add feedback question..."
                  className="flex-1 px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                  required
                />
                <select
                  value={newFeedbackQ.type}
                  onChange={(e) => setNewFeedbackQ((p) => ({ ...p, type: e.target.value }))}
                  className="px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                >
                  <option value="rating">1-5 Rating</option>
                  <option value="text">Text Comment</option>
                </select>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#4285f4] text-white font-semibold hover:opacity-90">
                  Add
                </button>
              </form>

              {feedbackQuestions.length > 0 && (
                <>
                  <form onSubmit={submitFeedback} className="space-y-4 p-4 bg-[var(--bg)] rounded-lg border border-[var(--border)]">
                    <h4 className="font-semibold text-[var(--fg)]">
                      {feedbackQuizId
                        ? `Feedback for: ${quizzes.find((q) => q.id === feedbackQuizId)?.title || 'Selected Quiz'}`
                        : (feedbackTitle || 'Feedback Form')}
                    </h4>
                    {!feedbackQuizId && (
                      <p className="text-sm text-[var(--muted)]">Select a quiz above so this feedback is saved for that quiz.</p>
                    )}
                    <div>
                      <label className="block text-[var(--fg)] mb-2">Your name (person writing feedback) *</label>
                      <input
                        type="text"
                        value={feedbackAuthorName}
                        onChange={(e) => setFeedbackAuthorName(e.target.value)}
                        placeholder="Enter your name"
                        required
                        className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] text-[var(--fg)]"
                      />
                    </div>
                    {feedbackQuestions.map((q) => (
                      <div key={q.id}>
                        <label className="block text-[var(--fg)] mb-2">{q.text} {q.required && '*'}</label>
                        {q.type === 'rating' ? (
                          <div className="flex flex-col gap-1">
                            <div className="flex gap-1 items-center" role="group" aria-label={`Rating 1 to 5 for ${q.text}`}>
                              {[1, 2, 3, 4, 5].map((n) => (
                                <button
                                  key={n}
                                  type="button"
                                  onClick={() => setFeedbackValues((p) => ({ ...p, [q.text]: n }))}
                                  className="p-0.5 text-2xl text-amber-400 hover:scale-110 transition-transform focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-[var(--bg)] rounded"
                                  title={`${n} star${n > 1 ? 's' : ''}`}
                                >
                                  {feedbackValues[q.text] >= n ? <FaStar className="fill-current" /> : <FaRegStar className="fill-current" />}
                                </button>
                              ))}
                            </div>
                            {feedbackValues[q.text] != null && (
                              <p className="flex items-center gap-0.5 text-amber-400 text-lg" aria-label={`${feedbackValues[q.text]} stars`}>
                                {[1, 2, 3, 4, 5].map((n) => (
                                  <span key={n}>{feedbackValues[q.text] >= n ? <FaStar className="fill-current inline" /> : <FaRegStar className="fill-current inline" />}</span>
                                ))}
                              </p>
                            )}
                          </div>
                        ) : (
                          <textarea
                            value={feedbackValues[q.text] || ''}
                            onChange={(e) => setFeedbackValues((p) => ({ ...p, [q.text]: e.target.value }))}
                            placeholder="Your feedback..."
                            rows={3}
                            className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] text-[var(--fg)]"
                          />
                        )}
                      </div>
                    ))}
                    <button type="submit" className="px-6 py-2 rounded-lg bg-[#34a853] text-white font-semibold hover:opacity-90">
                      Submit Feedback
                    </button>
                  </form>

                  {feedbackResponses.length > 0 && (
                    <div className="mt-6">
                      <div className="flex flex-wrap items-center gap-3 mb-3">
                        <h4 className="font-semibold text-[var(--fg)]">Responses ({feedbackResponses.length})</h4>
                        <select
                          value={feedbackFilterQuizId ?? ''}
                          onChange={(e) => setFeedbackFilterQuizId(e.target.value ? Number(e.target.value) : null)}
                          className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] text-sm"
                        >
                          <option value="">All quizzes</option>
                          {[...new Set(feedbackResponses.map((r) => r.quizId).filter(Boolean))].map((quizId) => {
                            const r = feedbackResponses.find((x) => x.quizId === quizId);
                            return (
                              <option key={quizId} value={quizId}>
                                {r?.quizTitle || `Quiz ${quizId}`}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                      <div className="space-y-3 max-h-60 overflow-y-auto">
                        {feedbackResponses
                          .filter((r) => !feedbackFilterQuizId || r.quizId === feedbackFilterQuizId)
                          .map((r) => (
                            <div key={r.id} className="p-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--fg)] flex gap-3">
                              <div className="flex-1 min-w-0">
                                {r.quizTitle && (
                                  <p className="font-semibold text-[var(--muted)] mb-1">Quiz: {r.quizTitle}</p>
                                )}
                                {Object.entries(r).filter(([k]) => !['id', 'timestamp', 'quizId', 'quizTitle'].includes(k)).map(([k, v]) => {
                                  const ratingQ = feedbackQuestions.find((fq) => fq.text === k && fq.type === 'rating');
                                  const raw = Number(v);
                                  const numStars = ratingQ && !Number.isNaN(raw) && raw >= 1 && raw <= 5 ? raw : null;
                                  return (
                                    <p key={k} className="flex items-center gap-1 flex-wrap">
                                      <strong>{k}:</strong>
                                      {numStars != null ? (
                                        <span className="flex items-center gap-0.5 text-amber-400" aria-label={`${numStars} stars`}>
                                          {[1, 2, 3, 4, 5].map((n) => (
                                            <span key={n}>{n <= numStars ? <FaStar className="fill-current inline" /> : <FaRegStar className="fill-current inline" />}</span>
                                          ))}
                                        </span>
                                      ) : (
                                        <span>{String(v)}</span>
                                      )}
                                    </p>
                                  );
                                })}
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFeedbackResponse(r.id)}
                                className="text-red-500 hover:underline text-sm font-medium shrink-0 self-start"
                                title="Remove this response"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* EVENTS TAB */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 text-[var(--fg)]">
                Event Registration
              </h2>
              <p className="text-[var(--muted)] mb-4">
                Create registration forms for workshops, seminars, and school events.
              </p>

              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block font-medium text-[var(--fg)] mb-1">Event Title</label>
                  <input
                    type="text"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    placeholder="e.g., Science Workshop 2025"
                    className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[var(--fg)] mb-1">Event Date</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                  />
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-semibold text-[var(--fg)] mb-2">Registration Fields</h4>
                {eventFields.map((f) => (
                  <div key={f.id} className="flex gap-2 items-center mb-2">
                    <input
                      type="text"
                      value={f.label}
                      onChange={(e) => updateEventField(f.id, { label: e.target.value })}
                      placeholder="Field label"
                      className="flex-1 px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                    />
                    <select
                      value={f.type}
                      onChange={(e) => updateEventField(f.id, { type: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                    >
                      <option value="text">Text</option>
                      <option value="email">Email</option>
                      <option value="tel">Phone</option>
                    </select>
                    <label className="flex items-center gap-1 text-sm text-[var(--fg)]">
                      <input
                        type="checkbox"
                        checked={f.required}
                        onChange={(e) => updateEventField(f.id, { required: e.target.checked })}
                      />
                      Required
                    </label>
                    {eventFields.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeEventField(f.id)}
                        className="text-red-500 hover:underline text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addEventField}
                  className="text-[#4285f4] hover:underline text-sm font-medium mt-2"
                >
                  + Add Field
                </button>
              </div>

              <form onSubmit={submitRegistration} className="p-4 bg-[var(--bg)] rounded-lg border border-[var(--border)] space-y-4">
                <h4 className="font-semibold text-[var(--fg)]">Register for: {eventTitle || 'Event'}</h4>
                {eventFields.map((f) => (
                  <div key={f.id}>
                    <label className="block text-sm text-[var(--fg)] mb-1">{f.label} {f.required && '*'}</label>
                    <input
                      type={f.type}
                      value={regFormData[f.id] || ''}
                      onChange={(e) => setRegFormData((p) => ({ ...p, [f.id]: e.target.value }))}
                      required={f.required}
                      className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] text-[var(--fg)]"
                    />
                  </div>
                ))}
                <button type="submit" className="px-6 py-2 rounded-lg bg-[#34a853] text-white font-semibold hover:opacity-90">
                  Register
                </button>
              </form>

              {eventRegistrations.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-semibold text-[var(--fg)] mb-3">Registrations ({eventRegistrations.length})</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {eventRegistrations.map((r) => (
                      <div key={r.id} className="p-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--fg)]">
                        {Object.entries(r).filter(([k]) => !['id', 'eventTitle', 'eventDate'].includes(k)).map(([k, v]) => (
                          <span key={k} className="mr-4"><strong>{k}:</strong> {String(v)}</span>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-12">
          <RelatedTools currentToolHref="/google-forms" />
        </div>

        {/* Informational Content Sections */}
        <div className="mt-12 space-y-10">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Free Online Form Builder – Create Online Forms Quickly and Easily
            </h1>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Collecting information online has become essential for businesses, websites, and organizations. A free online form builder is a simple tool that allows you to create online forms quickly for surveys, registrations, feedback, and data collection.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Whether you need a contact online form, registration form, or feedback form, this simple form builder helps you build professional forms without any coding knowledge.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              If you are looking for an easy form maker or form generator to build forms online, this online form generator provides a fast and convenient solution.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is a Form Builder?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              A form builder is an online tool that allows users to design and create digital forms for collecting information from users. It works as a form creator that helps individuals and businesses create structured forms for different purposes.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              These forms can be used to gather:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Contact details</li>
              <li>Customer feedback</li>
              <li>Survey responses using a survey form creator</li>
              <li>Event registrations</li>
              <li>Business inquiries</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              With an online form generator, you can easily design forms and collect responses efficiently.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use an Online Form Builder?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using a simple form builder offers several advantages for businesses and individuals who want to create online forms quickly and efficiently.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              It helps you:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Collect data quickly</li>
              <li>Automate information gathering</li>
              <li>Improve communication with users</li>
              <li>Save time compared to manual data collection</li>
              <li>Organize responses in one place</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of managing paper forms or emails, an online form allows everything to be handled digitally and more efficiently.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use the Form Builder
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using an online form generator or form maker is simple and requires only a few steps:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Open the form builder tool</li>
              <li>Choose the type of online form you want to create</li>
              <li>Add fields such as name, email, or message</li>
              <li>Customize the layout using the form creator</li>
              <li>Publish or share the form link</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-4">
              Once created, users can easily fill out the survey form or contact form and submit their responses online.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Form Builder
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Easy Form Creation</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Build forms quickly using a simple form builder without any technical knowledge.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Multiple Field Options</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Add text fields, dropdowns, checkboxes, and more to your online form.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Customizable Design</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Adjust the form layout and structure easily with the form creator.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Fast Data Collection</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Collect responses instantly using an online form generator.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Online Accessibility</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Create and manage your form maker from any device with internet access.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Should Use This Tool?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              A form builder is useful for many users who need to create online forms, including:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Business owners</li>
              <li>Website administrators</li>
              <li>Event organizers</li>
              <li>Marketing teams</li>
              <li>Teachers and educators</li>
              <li>Freelancers and consultants</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-4">
              Anyone who needs to collect information through an online form can benefit from this tool.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Common Use Cases
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              A form generator or survey form creator can be used in many situations, such as:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Contact forms for websites</li>
              <li>Customer feedback forms</li>
              <li>Online surveys using a survey form</li>
              <li>Event registration forms</li>
              <li>Job application forms</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-4">
              Using a form maker makes collecting information simple and efficient.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Online Form Builder vs Traditional Forms
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)]">Traditional Forms</th>
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)]">Online Form Builder</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Paper-based collection</td>
                    <td className="py-3 px-4">Digital online form submissions</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Time-consuming processing</td>
                    <td className="py-3 px-4">Instant responses with a form generator</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Hard to organize data</td>
                    <td className="py-3 px-4">Easy data management</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Limited accessibility</td>
                    <td className="py-3 px-4">Accessible anywhere</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-6">
              Using a free online form builder simplifies data collection and improves efficiency.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Using a Form Builder
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using an online form generator or form creator offers several benefits:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Faster information collection</li>
              <li>Better organization of responses</li>
              <li>Easy form customization</li>
              <li>Improved user experience</li>
              <li>Ability to create online forms from anywhere</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-4">
              A simple form builder helps businesses and individuals streamline their data collection process.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Is the form builder free to use?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">Yes, the free online form builder is available online and can be used without cost.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Do I need coding skills to create forms?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">No, this form creator allows you to build forms easily without coding.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Can I customize the form fields?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">Yes, the form maker allows you to add and customize different types of form fields.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Can users submit responses online?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">Yes, users can fill out and submit responses through the online form directly on the internet.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Conclusion</h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              A free online form builder is a powerful and easy-to-use tool that allows you to create online forms quickly for collecting information. Whether you need surveys, registrations, or feedback forms, this form generator, form maker, and survey form creator simplifies the process and helps you manage responses efficiently.
            </p>
          </section>
        </div>

        <div className="mt-12">
          <Disqus identifier="google-forms" title="Forms for Education – Quizzes, Feedback & Submissions" />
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

export default GoogleForms;
