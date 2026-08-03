import { verifyToken } from '../utils/referralSecurity.js';

function readBearer(req) {
  const authHeader = req.headers.authorization;
  return authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
}

export function requireAdmin(req, res, next) {
  const payload = verifyToken(readBearer(req));
  if (!payload || payload.role !== 'admin') {
    return res.status(401).json({ success: false, error: 'Admin authentication required' });
  }

  req.admin = payload;
  return next();
}

export function requireReferral(req, res, next) {
  const payload = verifyToken(readBearer(req));
  if (!payload || payload.role !== 'referral') {
    return res.status(401).json({ success: false, error: 'Referral authentication required' });
  }

  req.referral = payload;
  return next();
}
