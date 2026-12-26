'use strict';
const C = require('./constants');

const norm = (s) => String(s == null ? '' : s).toLowerCase().trim();

// Age is always calculated from date of birth, so it updates automatically every year.
function ageOf(dob, now = new Date()) {
  if (!dob) return null;
  const d = new Date(dob + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return null;
  let a = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--;
  return a;
}

function matchKey(list, v) {
  if (!v) return null;
  const n = norm(v);
  const hit = list.find((x) => norm(x.en) === n || norm(x.ta) === n || (x.zodiac && norm(x.zodiac) === n));
  return hit ? hit.en : null;
}

function toInt(v) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
}

// Validate any incoming filter object (from URL, UI or AI) against allowed values.
function cleanFilters(f, settings) {
  f = f || {};
  const out = {};
  if (f.gender === 'Male' || f.gender === 'Female') out.gender = f.gender;
  const star = matchKey(C.STARS, f.star); if (star) out.star = star;
  const rasi = matchKey(C.RASIS, f.rasi); if (rasi) out.rasi = rasi;
  const district = matchKey(settings.districts || C.DISTRICTS, f.district); if (district) out.district = district;
  if (f.town && typeof f.town === 'string') out.town = f.town.trim().slice(0, 60);
  let min = toInt(f.minAge); let max = toInt(f.maxAge);
  if (min != null && (min < 18 || min > 80)) min = null;
  if (max != null && (max < 18 || max > 80)) max = null;
  if (min != null && max != null && min > max) [min, max] = [max, min];
  if (min != null) out.minAge = min;
  if (max != null) out.maxAge = max;
  if (f.q && typeof f.q === 'string' && f.q.trim()) out.q = f.q.trim().slice(0, 80);
  const marital = matchKey(C.MARITAL, f.marital); if (marital) out.marital = marital;
  const dosham = matchKey(C.DOSHAM, f.dosham); if (dosham) out.dosham = dosham;
  if (f.photo === '1' || f.photo === 1 || f.photo === true) out.photo = '1';
  if (f.jathagam === '1' || f.jathagam === 1 || f.jathagam === true) out.jathagam = '1';
  return out;
}

function haystack(p) {
  return norm([p.id, p.name, p.education, p.occupation, p.workPlace, p.town, p.district, p.nativePlace,
    p.star, p.rasi, p.kulam, p.about].join(' '));
}

function searchProfiles(profiles, f, { sort = 'newest', includeAll = false } = {}) {
  const now = new Date();
  let list = profiles.filter((p) => includeAll || p.status === 'approved');
  if (f.gender) list = list.filter((p) => p.gender === f.gender);
  if (f.star) list = list.filter((p) => p.star === f.star);
  if (f.rasi) list = list.filter((p) => p.rasi === f.rasi);
  if (f.district) list = list.filter((p) => p.district === f.district);
  if (f.marital) list = list.filter((p) => (p.maritalStatus || 'Never Married') === f.marital);
  if (f.dosham) list = list.filter((p) => p.dosham === f.dosham);
  if (f.photo) list = list.filter((p) => p.photos && p.photos.length);
  if (f.jathagam) list = list.filter((p) => p.jathagam);
  if (f.town) {
    const t = norm(f.town);
    list = list.filter((p) => norm(p.town).includes(t) || norm(p.nativePlace).includes(t) || norm(p.district) === t);
  }
  if (f.minAge != null || f.maxAge != null) {
    list = list.filter((p) => {
      const a = ageOf(p.dob, now);
      if (a == null) return false;
      if (f.minAge != null && a < f.minAge) return false;
      if (f.maxAge != null && a > f.maxAge) return false;
      return true;
    });
  }
  if (f.q) {
    const tokens = norm(f.q).split(/\s+/).filter(Boolean);
    list = list.filter((p) => { const h = haystack(p); return tokens.every((t) => h.includes(t)); });
  }
  const byNew = (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.createdAt).localeCompare(String(a.createdAt));
  if (sort === 'ageAsc') list.sort((a, b) => String(b.dob).localeCompare(String(a.dob)));
  else if (sort === 'ageDesc') list.sort((a, b) => String(a.dob).localeCompare(String(b.dob)));
  else list.sort(byNew);
  return list;
}

// What visitors are allowed to see.
function publicProfile(p, settings) {
  const { phone, whatsapp, contactName, notes, demo, ...rest } = p;
  const out = { ...rest, age: ageOf(p.dob), birthYear: p.dob ? Number(p.dob.slice(0, 4)) : null, demo: !!demo };
  if (settings.showContact) Object.assign(out, { phone, whatsapp, contactName });
  if (!settings.showHoroscope) { out.jathagam = null; out.planets = {}; out.amsam = {}; }
  return out;
}

module.exports = { ageOf, cleanFilters, searchProfiles, publicProfile, norm, matchKey };
