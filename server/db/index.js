import Database from 'better-sqlite3';
import { scryptSync, randomBytes } from 'crypto';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

let db = null;

export function getDb() {
  if (!db) {
    const dbPath = process.env.SQLITE_PATH || join(__dirname, 'attendance.db');
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    runMigrations();
  }
  return db;
}

function runMigrations() {
  const schemaPath = join(__dirname, 'schema.sql');
  const schema = readFileSync(schemaPath, 'utf8');
  db.exec(schema);
  seedIfEmpty();
}

function seedIfEmpty() {
  const courseCount = db.prepare('SELECT COUNT(*) AS c FROM courses').get();
  if (courseCount.c === 0) {
    db.prepare(
      "INSERT INTO courses (name, code) VALUES ('General', 'GEN-101')"
    ).run();
    db.prepare(
      "INSERT INTO assignment_definitions (course_id, title, allow_resubmission, max_file_size_mb) VALUES (1, 'General Assignment', 1, 10)"
    ).run();
  }
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get();
  if (userCount.c === 0) {
    const hash = hashPassword('teacher123');
    db.prepare(
      "INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'teacher')"
    ).run('teacher@example.com', hash);
  }
}

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64);
  return `${salt}:${derived.toString('hex')}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const derived = scryptSync(password, salt, 64);
  return derived.toString('hex') === hash;
}
