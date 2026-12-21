'use strict';
const crypto = require('crypto');
const db = require('./db');

const TOKEN_DAYS = 7;

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(pw), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function checkPassword(pw, stored) {
  if (!stored || !pw) return false;
  if (typeof pw !== 'string' || pw.length > 200) return false;
  const [salt, hash] = stored.split(':');
  const test = crypto.scryptSync(String(pw), salt, 64);
  const known = Buffer.from(hash, 'hex');
  return known.length === test.length && crypto.timingSafeEqual(known, test);
}

const MIN_PASSWORD = 8;

async function init() {
  const a = db.state.auth;
  const before = JSON.stringify(a);
  if (!a.secret) a.secret = crypto.randomBytes(32).toString('hex');
  if (process.env.RESET_ADMIN_PASSWORD) {
    a.passwordHash = hashPassword(process.env.RESET_ADMIN_PASSWORD);
    console.log('  Admin password was reset from RESET_ADMIN_PASSWORD. Remove that setting now.');
  } else if (!a.passwordHash) {
    let pw = process.env.ADMIN_PASSWORD;
    if (!pw || pw.length < MIN_PASSWORD || pw === 'admin@123') {
      if (process.env.NODE_ENV === 'production') {
        // Never run a live site with a guessable password: make a random one and show it once.
        pw = crypto.randomBytes(9).toString('base64url');
        console.log(`  ADMIN_PASSWORD missing or too weak. Generated admin password: ${pw}`);
        console.log('  Log in with it and change it in Admin > Settings.');
      } else {
        pw = pw || 'admin@123';
        console.warn('  Using a weak admin password (fine for a local demo only). Set ADMIN_PASSWORD before going live.');
      }
    }
    a.passwordHash = hashPassword(pw);
  }
  if (JSON.stringify(a) !== before) await db.saveAuth();
}

const b64 = (s) => Buffer.from(s).toString('base64url');
const sig = (data) => crypto.createHmac('sha256', db.state.auth.secret).update(data).digest('base64url');

function issueToken() {
  const data = b64(JSON.stringify({ role: 'admin', exp: Date.now() + TOKEN_DAYS * 86400000, v: db.state.auth.passwordHash.slice(0, 8) }));
  return `${data}.${sig(data)}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return false;
  const [data, s] = token.split('.');
  if (!data || !s) return false;
  const expected = sig(data);
  if (expected.length !== s.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(s))) return false;
  try {
    const p = JSON.parse(Buffer.from(data, 'base64url').toString());
    // Changing the password logs out every old session.
    return p.exp > Date.now() && p.v === db.state.auth.passwordHash.slice(0, 8);
  } catch { return false; }
}

function requireAdmin(req, res, next) {
  const h = req.get('authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!verifyToken(token)) return res.status(401).json({ error: 'Please log in again.' });
  next();
}

async function setPassword(pw) {
  db.state.auth.passwordHash = hashPassword(pw);
  await db.saveAuth();
}

module.exports = { MIN_PASSWORD, init, checkPassword, issueToken, verifyToken, requireAdmin, setPassword,
  passwordOk: (pw) => checkPassword(pw, db.state.auth.passwordHash) };
