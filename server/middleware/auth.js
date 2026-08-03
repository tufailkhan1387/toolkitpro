import { createHmac } from 'crypto';
import { verifyPassword, getDb } from '../db/index.js';

const TEACHER_API_KEY = process.env.TEACHER_API_KEY;
const JWT_SECRET = process.env.JWT_SECRET || 'attendance-secret-change-in-production';

function createToken(payload, expiresInSeconds = 86400) {
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const data = JSON.stringify({ ...payload, exp });
  const b64 = Buffer.from(data, 'utf8').toString('base64url');
  const sig = createHmac('sha256', JWT_SECRET).update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const [b64, sig] = token.split('.');
  if (!b64 || !sig) return null;
  const expected = createHmac('sha256', JWT_SECRET).update(b64).digest('base64url');
  if (sig !== expected) return null;
  try {
    const data = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    if (data.exp && data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * Optional auth: Bearer token (JWT) or X-API-Key. Sets req.user for teacher/admin.
 */
export function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  const bearer = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const apiKey = req.headers['x-api-key'] || bearer;
  if (TEACHER_API_KEY && apiKey === TEACHER_API_KEY) {
    req.user = { role: 'teacher', apiKey: true };
    return next();
  }
  const payload = verifyToken(bearer || apiKey);
  if (payload && (payload.role === 'teacher' || payload.role === 'admin')) {
    req.user = payload;
    return next();
  }
  req.user = null;
  next();
}

export function requireTeacher(req, res, next) {
  if (req.user && (req.user.role === 'teacher' || req.user.role === 'admin')) {
    return next();
  }
  return res.status(403).json({ success: false, error: 'Teacher or admin access required' });
}

export function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password required' });
    }
    const db = getDb();
    const user = db.prepare('SELECT id, email, password_hash, role FROM users WHERE email = ?').get(String(email).trim());
    if (!user || !verifyPassword(String(password), user.password_hash)) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }
    if (user.role !== 'teacher' && user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Access restricted to teachers and admins' });
    }
    const token = createToken({ id: user.id, email: user.email, role: user.role });
    return res.json({
      success: true,
      user: { id: user.id, email: user.email, role: user.role },
      token,
    });
  } catch (err) {
    console.error('Login DB error:', err);
    return res.status(503).json({
      success: false,
      error: 'Database unavailable. Start the backend from the server folder: cd server && npm run dev (this app uses SQLite, not MySQL).',
    });
  }
}
