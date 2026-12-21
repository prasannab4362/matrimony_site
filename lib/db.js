'use strict';
// Storage layer. Two modes, same API:
//
//  * MySQL / MariaDB (production on Hostinger): used when DB_HOST (or DATABASE_URL) is set.
//    Profiles, settings, the admin login AND every uploaded photo / jathagam file are stored
//    in the database, so nothing is lost when the site is redeployed or the server is moved.
//  * JSON file (local demo): data/db.json + data/uploads/. Used when no database is configured.
//
// All data is also kept in memory (a matrimony site has a few thousand profiles at most), so
// searching is instant. Every change is written to storage before the request answers.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const C = require('./constants');

const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const FILE = path.join(DATA_DIR, 'db.json');
const DEMO_DIR = path.join(__dirname, '..', 'public', 'demo');

const MODE = process.env.DB_HOST || process.env.DATABASE_URL ? 'mysql' : 'json';
const FILE_NAME_RE = /^[a-f0-9]{24}\.(jpg|png|webp|pdf)$/;
const MIME_BY_EXT = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', pdf: 'application/pdf' };

let state = null;
let pool = null;

function defaultSettings() {
  return {
    siteName: 'Vaniya Chettiar Varan',
    siteNameTa: 'வாணிய செட்டியார் வரன்',
    tagline: 'Trusted matrimony for the Vaniya Chettiar community',
    taglineTa: 'வாணிய செட்டியார் சமூகத்திற்கான நம்பகமான திருமண தகவல் மையம்',
    aboutText: 'We help Vaniya Chettiar families find the right match. Browse verified bride and groom profiles, filter by star, rasi, district and age, and contact us on WhatsApp for horoscope matching and further details.',
    aboutTextTa: 'வாணிய செட்டியார் குடும்பங்களுக்கு சரியான வரனை கண்டறிய உதவுகிறோம். நட்சத்திரம், ராசி, மாவட்டம், வயது வாரியாக தேடி, ஜாதக பொருத்தம் மற்றும் மேலும் விவரங்களுக்கு வாட்ஸ்அப்பில் தொடர்பு கொள்ளுங்கள்.',
    contactName: 'Venkatesan',
    phone: '+91 99999 99999',
    whatsapp: '919999999999',
    email: '',
    address: 'Neyveli, Cuddalore District, Tamil Nadu',
    idPrefix: 'VCV',
    showContact: false,
    showHoroscope: true,
    allowRegistration: true,
    districts: C.DISTRICTS.map((d) => ({ ...d })),
  };
}

function freshState() {
  return { version: 2, seq: 1000, settings: defaultSettings(), auth: {}, profiles: [] };
}

function normalise() {
  state.settings = { ...defaultSettings(), ...state.settings };
  state.auth = state.auth || {};
  state.profiles = state.profiles || [];
  state.seq = Number(state.seq) || 1000;
  // Sample profiles get their demo photo from public/demo/<ID>.jpg when it exists.
  for (const p of state.profiles) {
    if (p.demo && (!p.photos || !p.photos.length) && fs.existsSync(path.join(DEMO_DIR, p.id + '.jpg'))) {
      p.photos = ['/demo/' + p.id + '.jpg'];
    }
  }
}

/* ======================= JSON-file mode ======================= */

let lastBackupDay = '';
function writeJson() {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(state, null, 1));
  fs.renameSync(tmp, FILE);
  const day = new Date().toISOString().slice(0, 10);
  if (day !== lastBackupDay) {
    lastBackupDay = day;
    try {
      fs.copyFileSync(FILE, path.join(BACKUP_DIR, `db-${day}.json`));
      const old = fs.readdirSync(BACKUP_DIR).filter((f) => f.startsWith('db-')).sort();
      while (old.length > 14) fs.unlinkSync(path.join(BACKUP_DIR, old.shift()));
    } catch (e) { console.warn('Backup failed:', e.message); }
  }
}

/* ======================= MySQL mode ======================= */

function mysqlConfig() {
  const base = {
    waitForConnections: true, connectionLimit: Number(process.env.DB_POOL) || 5, charset: 'utf8mb4',
    enableKeepAlive: true, dateStrings: true, supportBigNumbers: true,
  };
  if (process.env.DATABASE_URL) return { ...base, uri: process.env.DATABASE_URL };
  return {
    ...base,
    // On Hostinger use 127.0.0.1 (not "localhost": Node may resolve it to IPv6 ::1).
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === '1' ? { rejectUnauthorized: process.env.DB_SSL_INSECURE !== '1' } : undefined,
  };
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS vc_meta (
     k VARCHAR(40) NOT NULL PRIMARY KEY,
     v LONGTEXT NOT NULL,
     updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS vc_profiles (
     id VARCHAR(24) NOT NULL PRIMARY KEY,
     name VARCHAR(100) NOT NULL DEFAULT '',
     gender VARCHAR(10) NOT NULL DEFAULT '',
     status VARCHAR(12) NOT NULL DEFAULT 'pending',
     data LONGTEXT NOT NULL,
     created_at VARCHAR(30) NOT NULL DEFAULT '',
     updated_at VARCHAR(30) NOT NULL DEFAULT '',
     KEY idx_status (status), KEY idx_gender (gender)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS vc_files (
     name VARCHAR(40) NOT NULL PRIMARY KEY,
     mime VARCHAR(40) NOT NULL,
     size INT UNSIGNED NOT NULL,
     data LONGBLOB NOT NULL,
     created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
];

async function q(sql, params) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

async function putMeta(k, v) {
  await q('INSERT INTO vc_meta (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)', [k, JSON.stringify(v)]);
}

async function putProfileRow(p) {
  await q(
    `INSERT INTO vc_profiles (id, name, gender, status, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name), gender = VALUES(gender), status = VALUES(status),
       data = VALUES(data), updated_at = VALUES(updated_at)`,
    [p.id, String(p.name || '').slice(0, 100), p.gender || '', p.status || 'pending', JSON.stringify(p), p.createdAt || '', p.updatedAt || ''],
  );
}

async function initMysql() {
  const mysql = require('mysql2/promise');
  pool = mysql.createPool(mysqlConfig());
  for (const sql of SCHEMA) await q(sql);

  const meta = await q('SELECT k, v FROM vc_meta');
  const rows = await q('SELECT data FROM vc_profiles');
  const m = Object.fromEntries(meta.map((r) => [r.k, JSON.parse(r.v)]));

  if (!meta.length && !rows.length) {
    // Brand-new database: bring over the local JSON data (if any), otherwise add sample profiles.
    if (fs.existsSync(FILE)) {
      state = JSON.parse(fs.readFileSync(FILE, 'utf8'));
      console.log(`  Moving ${state.profiles.length} profiles from ${FILE} into MySQL…`);
      await migrateUploads();
    } else {
      state = freshState();
      if (process.env.SEED_DEMO !== '0') require('./seed').seed(state);
    }
    normalise();
    await putMeta('settings', state.settings);
    await putMeta('auth', state.auth);
    await putMeta('seq', state.seq);
    for (const p of state.profiles) await putProfileRow(p);
    return;
  }
  state = { version: 2, seq: m.seq, settings: m.settings, auth: m.auth, profiles: rows.map((r) => JSON.parse(r.data)) };
  normalise();
}

// Copy files from data/uploads into the database (first start after switching to MySQL).
async function migrateUploads() {
  if (!fs.existsSync(UPLOAD_DIR)) return;
  for (const name of fs.readdirSync(UPLOAD_DIR)) {
    if (!FILE_NAME_RE.test(name)) continue;
    const data = fs.readFileSync(path.join(UPLOAD_DIR, name));
    await q('INSERT IGNORE INTO vc_files (name, mime, size, data) VALUES (?, ?, ?, ?)',
      [name, MIME_BY_EXT[name.split('.').pop()], data.length, data]);
  }
}

/* ======================= public API ======================= */

async function init() {
  if (MODE === 'mysql') {
    await initMysql();
  } else {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    if (fs.existsSync(FILE)) state = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    else {
      state = freshState();
      if (process.env.SEED_DEMO !== '0') require('./seed').seed(state);
    }
    normalise();
    writeJson();
  }
}

// Saves are queued one after another so two quick edits can never be written out of order.
let chain = Promise.resolve();
function queue(fn) {
  const run = chain.then(fn);
  chain = run.catch(() => {});
  return run;
}

const saveProfile = (p) => queue(async () => {
  if (MODE === 'mysql') { await putProfileRow(p); await putMeta('seq', state.seq); } else writeJson();
});
const deleteProfileRows = (ids) => queue(async () => {
  if (MODE === 'mysql') { if (ids.length) await q('DELETE FROM vc_profiles WHERE id IN (?)', [ids]); } else writeJson();
});
const saveSettings = () => queue(async () => {
  if (MODE === 'mysql') await putMeta('settings', state.settings); else writeJson();
});
const saveAuth = () => queue(async () => {
  if (MODE === 'mysql') await putMeta('auth', state.auth); else writeJson();
});

function nextId() {
  state.seq += 1;
  return (state.settings.idPrefix || 'VCV') + state.seq;
}

/* ---------- uploaded files (photos, jathagam) ---------- */

// Stores a verified file and returns its public URL (/uploads/<random>.<ext>).
async function putFile(buffer, ext) {
  const name = crypto.randomBytes(12).toString('hex') + '.' + ext;
  if (MODE === 'mysql') {
    await q('INSERT INTO vc_files (name, mime, size, data) VALUES (?, ?, ?, ?)', [name, MIME_BY_EXT[ext], buffer.length, buffer]);
  } else {
    await fs.promises.writeFile(path.join(UPLOAD_DIR, name), buffer, { flag: 'wx' });
  }
  return '/uploads/' + name;
}

// Returns { mime, data } or null.
async function getFile(name) {
  if (!FILE_NAME_RE.test(name)) return null;
  if (MODE === 'mysql') {
    const rows = await q('SELECT mime, data FROM vc_files WHERE name = ?', [name]);
    return rows.length ? { mime: rows[0].mime, data: rows[0].data } : null;
  }
  try {
    return { mime: MIME_BY_EXT[name.split('.').pop()], data: await fs.promises.readFile(path.join(UPLOAD_DIR, name)) };
  } catch { return null; }
}

async function removeUpload(url) {
  if (!url || !url.startsWith('/uploads/')) return;
  const name = path.basename(url);
  if (!FILE_NAME_RE.test(name)) return;
  try {
    if (MODE === 'mysql') await q('DELETE FROM vc_files WHERE name = ?', [name]);
    else await fs.promises.unlink(path.join(UPLOAD_DIR, name));
  } catch (e) { if (e.code !== 'ENOENT') console.warn('Could not delete file', name, e.message); }
}

async function ping() {
  if (MODE === 'mysql') await q('SELECT 1');
  return true;
}

module.exports = {
  MODE, DATA_DIR, UPLOAD_DIR, FILE, init, nextId, defaultSettings,
  saveProfile, deleteProfileRows, saveSettings, saveAuth,
  putFile, getFile, removeUpload, ping,
  get state() { return state; },
  getSettings: () => state.settings,
  getProfiles: () => state.profiles,
  findProfile: (id) => state.profiles.find((p) => p.id.toLowerCase() === String(id).toLowerCase()),
};
