'use strict';
const path = require('path');
require('./lib/env').load(path.join(__dirname, '.env'));

const express = require('express');
const multer = require('multer');
const db = require('./lib/db');
const C = require('./lib/constants');
const auth = require('./lib/auth');
const { cleanFilters, searchProfiles, publicProfile, ageOf, matchKey } = require('./lib/search');
const { handleChat } = require('./lib/chat');

const PORT = Number(process.env.PORT) || 3000;
const PROD = process.env.NODE_ENV === 'production';
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 1));

/* ---------- security headers ---------- */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');
app.use((req, res, next) => {
  res.set({
    'Content-Security-Policy': CSP,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
  });
  if (req.secure) res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
app.use(express.json({ limit: '200kb' }));

/* ---------- helpers ---------- */
// Express 4 does not catch errors thrown in async handlers: wrap them.
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function rateLimit(max, windowMs) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    let h = hits.get(req.ip);
    if (!h || now > h.reset) { h = { n: 0, reset: now + windowMs }; hits.set(req.ip, h); }
    if (++h.n > max) {
      res.set('Retry-After', String(Math.ceil((h.reset - now) / 1000)));
      return res.status(429).json({ error: 'Too many requests. Please wait a little and try again.' });
    }
    if (hits.size > 5000) for (const [k, v] of hits) if (now > v.reset) hits.delete(k);
    next();
  };
}

/* ---------- uploaded files ---------- */
// Photos and jathagam files are served from storage (MySQL on Hostinger, disk locally).
app.get('/uploads/:name', ah(async (req, res) => {
  const f = await db.getFile(req.params.name);
  if (!f) return res.status(404).end();
  res.set({
    'Content-Type': f.mime,
    'Content-Length': String(f.data.length),
    'Cache-Control': 'public, max-age=2592000, immutable',
    'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    'Content-Disposition': 'inline',
  });
  res.end(f.data);
}));

app.use(express.static(path.join(__dirname, 'public'), {
  extensions: ['html'],
  dotfiles: 'ignore',
  setHeaders(res, p) {
    if (/\.(html|js|css|webmanifest)$/.test(p)) res.set('Cache-Control', 'no-cache');
    else if (/[\\/]demo[\\/]|[\\/]icons[\\/]/.test(p)) res.set('Cache-Control', 'public, max-age=604800');
  },
}));

// The real file type is read from the first bytes, never trusted from the browser.
function sniff(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  if (buf.toString('latin1', 0, 5) === '%PDF-') return 'pdf';
  return null;
}

const MAX_MB = Number(process.env.MAX_UPLOAD_MB) || 6;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MB * 1024 * 1024, files: 4, fields: 90, fieldSize: 20 * 1024, parts: 100 },
  fileFilter: (req, file, cb) => {
    if (!['photos', 'jathagam'].includes(file.fieldname)) return cb(new Error('Unexpected file.'));
    cb(null, true);
  },
}).fields([{ name: 'photos', maxCount: 3 }, { name: 'jathagam', maxCount: 1 }]);

function withUpload(req, res, next) {
  upload(req, res, (err) => {
    if (!err) return next();
    const msg = err.code === 'LIMIT_FILE_SIZE' ? `File too large (max ${MAX_MB} MB).`
      : err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE' ? 'Too many files (max 3 photos and 1 jathagam).'
        : err instanceof multer.MulterError ? 'Upload failed. Please try again.' : err.message;
    res.status(400).json({ error: msg });
  });
}

// Checks the uploaded files. Returns an error message, or null when all are fine.
function checkFiles(files) {
  for (const f of (files && files.photos) || []) {
    const kind = sniff(f.buffer);
    if (!kind || kind === 'pdf') return 'Photos must be JPG, PNG or WEBP images.';
    f.ext = kind;
  }
  const j = files && files.jathagam && files.jathagam[0];
  if (j) {
    const kind = sniff(j.buffer);
    if (!kind) return 'Jathagam must be a JPG, PNG or WEBP image, or a PDF file.';
    j.ext = kind;
  }
  return null;
}

// Saves verified files to storage; sets f.url on each. Undo with dropStored().
async function storeFiles(files) {
  for (const list of Object.values(files || {})) for (const f of list) f.url = await db.putFile(f.buffer, f.ext);
}
async function dropStored(files) {
  for (const list of Object.values(files || {})) for (const f of list) if (f.url) await db.removeUpload(f.url);
}

const str = (v) => (typeof v === 'string' ? v : v == null ? undefined : String(v));

// Build/validate a profile from submitted form fields + stored files.
function buildProfile(body, files, existing, isAdmin) {
  const settings = db.getSettings();
  const p = existing ? { ...existing } : {};
  const errors = [];
  for (const [k, max] of Object.entries(C.TEXT_FIELDS)) {
    if (body[k] !== undefined) p[k] = String(str(body[k])).trim().slice(0, max);
    else if (!existing) p[k] = '';
  }
  const pick = (list, key, keepOld = true) => {
    const v = matchKey(list, str(body[key]));
    if (v) return v;
    return body[key] === undefined && existing && keepOld ? existing[key] || '' : '';
  };
  p.gender = ['Male', 'Female'].includes(body.gender) ? body.gender : (existing ? existing.gender : '');
  p.star = pick(C.STARS, 'star');
  p.rasi = pick(C.RASIS, 'rasi');
  p.lagnam = pick(C.RASIS, 'lagnam');
  p.district = pick(settings.districts, 'district');
  p.maritalStatus = pick(C.MARITAL, 'maritalStatus') || 'Never Married';
  p.dosham = pick(C.DOSHAM, 'dosham');
  // Jathagam charts: graha -> rasi (all optional). The Rasi chart's Lagnam is p.lagnam itself.
  const chart = (list, prefix, old) => {
    const out = {};
    for (const { en } of list) {
      const sent = body[prefix + en];
      const v = sent === undefined ? (old || {})[en] : matchKey(C.RASIS, str(sent));
      if (v) out[en] = v;
    }
    return out;
  };
  p.planets = chart(C.PLANETS, 'planet_', existing && existing.planets);
  p.amsam = chart(C.GRAHAS, 'amsam_', existing && existing.amsam);
  p.complexion = pick(C.COMPLEXION, 'complexion');
  if (body.dob !== undefined) p.dob = /^\d{4}-\d{2}-\d{2}$/.test(str(body.dob)) ? body.dob : '';

  if (!p.name) errors.push('Name is required');
  if (!p.gender) errors.push('Gender is required');
  if (!p.star) errors.push('Star (Nakshatram) is required');
  if (!p.rasi) errors.push('Rasi is required');
  if (!p.district) errors.push('District is required');
  const age = ageOf(p.dob);
  if (!p.dob || age == null) errors.push('Valid date of birth is required');
  else if (age < 18 || age > 80) errors.push('Age must be between 18 and 80');
  if (!isAdmin && !/^[+\d][\d\s-]{7,18}$/.test(p.phone || '')) errors.push('A valid phone number is required');
  if (p.whatsapp && !/^[+\d][\d\s-]{7,18}$/.test(p.whatsapp)) errors.push('WhatsApp number looks wrong');

  if (isAdmin) {
    if (C.STATUSES.includes(body.status)) p.status = body.status;
    p.featured = body.featured === '1' || body.featured === 'true' || body.featured === 'on';
    if (body.notes !== undefined) p.notes = String(str(body.notes)).slice(0, 2000);
  }

  // Photos: keep the ones still listed + add new uploads (max 3)
  const oldPhotos = existing ? existing.photos || [] : [];
  let keep = oldPhotos;
  if (body.keepPhotos !== undefined) {
    try { const k = JSON.parse(str(body.keepPhotos)); keep = oldPhotos.filter((u) => Array.isArray(k) && k.includes(u)); } catch { keep = oldPhotos; }
  }
  const newPhotos = ((files && files.photos) || []).map((f) => f.url);
  const photos = keep.concat(newPhotos);
  const removedFiles = oldPhotos.filter((u) => !photos.slice(0, 3).includes(u)).concat(photos.slice(3));
  p.photos = photos.slice(0, 3);

  // Jathagam (horoscope) file
  const j = files && files.jathagam && files.jathagam[0];
  if (j) {
    if (existing && existing.jathagam) removedFiles.push(existing.jathagam.url);
    p.jathagam = { url: j.url, type: j.ext === 'pdf' ? 'pdf' : 'image' };
  } else if (body.removeJathagam === '1' && existing && existing.jathagam) {
    removedFiles.push(existing.jathagam.url);
    p.jathagam = null;
  } else if (!existing) p.jathagam = null;

  return { p, errors, removedFiles };
}

// Shared flow for register / admin add / admin edit: verify → store files → validate → save.
async function saveSubmitted(req, res, { existing, isAdmin, finish }) {
  const fileErr = checkFiles(req.files);
  if (fileErr) return res.status(400).json({ error: fileErr });
  const pre = buildProfile(req.body, null, existing, isAdmin);
  // Only file-independent errors are possible here; reject before storing anything.
  if (pre.errors.length) return res.status(400).json({ error: pre.errors.join('. ') });
  await storeFiles(req.files);
  let p;
  try {
    const built = buildProfile(req.body, req.files, existing, isAdmin);
    p = built.p;
    finish(p);
    await db.saveProfile(p);
    for (const u of built.removedFiles) await db.removeUpload(u);
    return p;
  } catch (e) {
    // Undo the in-memory change so memory and storage stay the same.
    const list = db.getProfiles();
    const i = p ? list.indexOf(p) : -1;
    if (i >= 0) { if (existing) list[i] = existing; else list.splice(i, 1); }
    await dropStored(req.files).catch(() => {});
    throw e;
  }
}

const publicSettings = (s) => ({
  siteName: s.siteName, siteNameTa: s.siteNameTa, tagline: s.tagline, taglineTa: s.taglineTa,
  aboutText: s.aboutText, aboutTextTa: s.aboutTextTa, contactName: s.contactName, phone: s.phone,
  whatsapp: s.whatsapp, email: s.email, address: s.address, showContact: s.showContact,
  showHoroscope: s.showHoroscope, allowRegistration: s.allowRegistration,
});

/* ---------- public API ---------- */
app.get('/api/health', ah(async (req, res) => {
  await db.ping();
  res.set('Cache-Control', 'no-store').json({ ok: true, storage: db.MODE });
}));

app.get('/api/meta', (req, res) => {
  const s = db.getSettings();
  const live = db.getProfiles().filter((p) => p.status === 'approved');
  res.json({
    settings: publicSettings(s),
    stars: C.STARS.map(({ en, ta, rasis }) => ({ en, ta, rasis })),
    rasis: C.RASIS.map(({ en, ta, zodiac }) => ({ en, ta, zodiac })),
    grahas: C.GRAHAS,
    districts: s.districts,
    marital: C.MARITAL, dosham: C.DOSHAM, complexion: C.COMPLEXION, genders: C.GENDERS,
    counts: { total: live.length, female: live.filter((p) => p.gender === 'Female').length, male: live.filter((p) => p.gender === 'Male').length },
    ai: !!process.env.GROQ_API_KEY,
  });
});

app.get('/api/profiles', rateLimit(240, 60 * 1000), (req, res) => {
  const s = db.getSettings();
  const f = cleanFilters(req.query, s);
  const list = searchProfiles(db.getProfiles(), f, { sort: str(req.query.sort) });
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 24, 1), 60);
  const page = Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), 10000);
  res.json({
    total: list.length, page, limit, filters: f,
    items: list.slice((page - 1) * limit, page * limit).map((p) => publicProfile(p, s)),
  });
});

app.get('/api/profiles/:id', (req, res) => {
  const p = db.findProfile(req.params.id);
  if (!p || p.status !== 'approved') return res.status(404).json({ error: 'Profile not found' });
  res.json(publicProfile(p, db.getSettings()));
});

app.post('/api/register', rateLimit(6, 60 * 60 * 1000), withUpload, ah(async (req, res) => {
  const s = db.getSettings();
  if (!s.allowRegistration) return res.status(403).json({ error: 'Online registration is closed. Please contact us on WhatsApp.' });
  if (req.body.website) return res.json({ ok: true }); // honeypot for bots
  const p = await saveSubmitted(req, res, {
    existing: null, isAdmin: false,
    finish(x) {
      const now = new Date().toISOString();
      Object.assign(x, { id: db.nextId(), status: 'pending', featured: false, demo: false, notes: '', createdAt: now, updatedAt: now });
      db.getProfiles().push(x);
    },
  });
  if (p && !res.headersSent) res.json({ ok: true, id: p.id });
}));

app.post('/api/chat', rateLimit(30, 60 * 1000), ah(async (req, res) => {
  const message = String((req.body && req.body.message) || '').trim().slice(0, 500);
  if (!message) return res.status(400).json({ error: 'Empty message' });
  const s = db.getSettings();
  const out = await handleChat({ message, history: req.body.history, filters: req.body.filters, settings: s });
  const list = out.intent === 'info' ? [] : searchProfiles(db.getProfiles(), out.filters);
  res.json({ ...out, total: list.length, items: list.slice(0, 6).map((p) => publicProfile(p, s)) });
}));

/* ---------- admin API ---------- */
app.post('/api/admin/login', rateLimit(10, 15 * 60 * 1000), (req, res) => {
  if (!auth.passwordOk(req.body && req.body.password)) return res.status(401).json({ error: 'Wrong password' });
  res.json({ token: auth.issueToken() });
});

const admin = express.Router();
admin.use(rateLimit(600, 15 * 60 * 1000), auth.requireAdmin, (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

admin.get('/profiles', (req, res) => {
  const all = db.getProfiles();
  const stats = {
    total: all.length,
    approved: all.filter((p) => p.status === 'approved').length,
    pending: all.filter((p) => p.status === 'pending').length,
    female: all.filter((p) => p.gender === 'Female').length,
    male: all.filter((p) => p.gender === 'Male').length,
    demo: all.filter((p) => p.demo).length,
  };
  const items = [...all].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .map((p) => ({ ...p, age: ageOf(p.dob) }));
  res.json({ stats, items });
});

admin.post('/profiles', withUpload, ah(async (req, res) => {
  const p = await saveSubmitted(req, res, {
    existing: null, isAdmin: true,
    finish(x) {
      const now = new Date().toISOString();
      Object.assign(x, { id: db.nextId(), status: x.status || 'approved', demo: false, createdAt: now, updatedAt: now });
      db.getProfiles().push(x);
    },
  });
  if (p && !res.headersSent) res.json(p);
}));

admin.put('/profiles/:id', withUpload, ah(async (req, res) => {
  const existing = db.findProfile(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  const p = await saveSubmitted(req, res, {
    existing, isAdmin: true,
    finish(x) {
      x.updatedAt = new Date().toISOString();
      const list = db.getProfiles();
      list[list.indexOf(existing)] = x;
    },
  });
  if (p && !res.headersSent) res.json(p);
}));

admin.post('/profiles/:id/status', ah(async (req, res) => {
  const p = db.findProfile(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  if (!C.STATUSES.includes(req.body.status)) return res.status(400).json({ error: 'Bad status' });
  p.status = req.body.status;
  p.updatedAt = new Date().toISOString();
  await db.saveProfile(p);
  res.json(p);
}));

async function deleteProfiles(list) {
  const ids = new Set(list.map((p) => p.id));
  const all = db.getProfiles();
  for (let i = all.length - 1; i >= 0; i--) if (ids.has(all[i].id)) all.splice(i, 1);
  await db.deleteProfileRows([...ids]);
  for (const p of list) {
    for (const u of p.photos || []) await db.removeUpload(u);
    if (p.jathagam) await db.removeUpload(p.jathagam.url);
  }
}

admin.delete('/profiles/:id', ah(async (req, res) => {
  const p = db.findProfile(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  await deleteProfiles([p]);
  res.json({ ok: true });
}));

admin.post('/remove-demo', ah(async (req, res) => {
  const demo = db.getProfiles().filter((p) => p.demo);
  await deleteProfiles(demo);
  res.json({ removed: demo.length });
}));

admin.get('/settings', (req, res) => res.json(db.getSettings()));

admin.put('/settings', ah(async (req, res) => {
  const s = db.getSettings();
  const b = req.body || {};
  const textKeys = ['siteName', 'siteNameTa', 'tagline', 'taglineTa', 'aboutText', 'aboutTextTa', 'contactName', 'phone', 'whatsapp', 'email', 'address'];
  for (const k of textKeys) if (typeof b[k] === 'string') s[k] = b[k].trim().slice(0, 1500);
  s.whatsapp = String(s.whatsapp || '').replace(/\D/g, '').slice(0, 15);
  if (typeof b.idPrefix === 'string' && /^[A-Za-z]{1,6}$/.test(b.idPrefix)) s.idPrefix = b.idPrefix.toUpperCase();
  for (const k of ['showContact', 'showHoroscope', 'allowRegistration']) if (typeof b[k] === 'boolean') s[k] = b[k];
  if (Array.isArray(b.districts)) {
    const d = b.districts.slice(0, 200)
      .filter((x) => x && typeof x.en === 'string' && x.en.trim())
      .map((x) => ({ en: x.en.trim().slice(0, 60), ta: String(x.ta || '').trim().slice(0, 60) }));
    if (d.length) s.districts = d;
  }
  await db.saveSettings();
  res.json(s);
}));

admin.post('/password', ah(async (req, res) => {
  const { current, next } = req.body || {};
  if (!auth.passwordOk(current)) return res.status(400).json({ error: 'Current password is wrong' });
  if (typeof next !== 'string' || next.length < auth.MIN_PASSWORD || next.length > 200) {
    return res.status(400).json({ error: `New password must be at least ${auth.MIN_PASSWORD} characters` });
  }
  await auth.setPassword(next);
  res.json({ token: auth.issueToken() });
}));

admin.get('/backup', (req, res) => {
  const { auth: _a, ...safe } = db.state;
  res.set('Content-Disposition', `attachment; filename="varan-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json(safe);
});

app.use('/api/admin', admin);

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, 'public', '404.html')));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed' || err.type === 'entity.too.large') {
    return res.status(400).json({ error: 'Bad request' });
  }
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

(async () => {
  try {
    await db.init();
    await auth.init();
  } catch (e) {
    console.error('\n  Could not start: storage is not reachable.');
    console.error('  ' + (e.code ? e.code + ': ' : '') + e.message);
    if (db.MODE === 'mysql') console.error('  Check DB_HOST (use 127.0.0.1 on Hostinger), DB_USER, DB_PASSWORD and DB_NAME.\n');
    process.exit(1);
  }
  app.listen(PORT, () => {
    console.log(`\n  ${db.getSettings().siteName} is running`);
    console.log(`  Website : http://localhost:${PORT}`);
    console.log(`  Admin   : http://localhost:${PORT}/admin`);
    console.log(`  Storage : ${db.MODE === 'mysql' ? 'MySQL database (photos stored in the database)' : 'local file ' + db.FILE}`);
    console.log(`  AI chat : ${process.env.GROQ_API_KEY ? 'Groq (' + (process.env.GROQ_MODEL || 'llama-3.3-70b-versatile') + ')' : 'basic mode (add GROQ_API_KEY for full AI)'}`);
    if (!PROD) console.log('  Mode    : development (set NODE_ENV=production when live)');
    console.log('');
  });
})();
