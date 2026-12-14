import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import authRoutes from './routes/authRoutes.js';
import reminderRoutes from './routes/reminderRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import submissionRoutes from './routes/submissionRoutes.js';
import teacherRoutes from './routes/teacherRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import vectorConversionRoutes from './routes/vectorConversionRoutes.js';
import watermarkRoutes from './routes/watermarkRoutes.js';
import epsRoutes from './routes/epsRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import referralRoutes from './routes/referralRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import siteRoutes from './routes/siteRoutes.js';
import { getRobotsTxt, getSitemap } from './controllers/seoController.js';
import { startOpenAIKeyRotationReminder } from './services/openaiKeyRotationService.js';
import { mountFrontend } from './services/frontendServer.js';

const app = express();
const PORT = process.env.PORT || 5001;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, 'uploads');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use('/uploads', express.static(uploadsDir));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || 'http://localhost:5173');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/vector', vectorConversionRoutes);
app.use('/api/watermark', watermarkRoutes);
app.use('/api/eps', epsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/referral', referralRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/site', siteRoutes);
// Root-level SEO files; the web server must send these two paths to this backend.
app.get('/sitemap.xml', getSitemap);
app.get('/robots.txt', getRobotsTxt);

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

startOpenAIKeyRotationReminder(console);

// Optional: serve the built website from this server too, with SEO tags and real
// redirects in the first HTML response (see services/frontendServer.js).
if (process.env.SERVE_FRONTEND === 'true') {
  mountFrontend(app, {
    distDir: process.env.FRONTEND_DIST || path.join(__dirname, '..', 'dist'),
    siteUrl: (process.env.SITE_URL || process.env.APP_URL || 'https://toolkitpro.cloud').replace(/\/+$/, ''),
  });
}

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const basePort = Number(process.env.PORT) || 5001;

function tryListen(port) {
  const server = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
    if (port !== basePort) {
      console.log(`(Port ${basePort} was busy. Add VITE_REMINDER_API_URL=http://localhost:${port}/api/reminders to root .env)`);
    }
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && port < basePort + 5) {
      tryListen(port + 1);
    } else if (err.code === 'EADDRINUSE') {
      console.error(`\nPorts ${basePort}-${port} in use. Run: npx kill-port ${basePort} ${basePort + 1} ${basePort + 2}\n`);
      process.exit(1);
    } else {
      throw err;
    }
  });
}

tryListen(basePort);
