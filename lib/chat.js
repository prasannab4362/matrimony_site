'use strict';
// AI search assistant.
//  1. If GROQ_API_KEY is set, Groq (free, fast LLM API) turns the visitor's message
//     (Tamil, English or Tanglish) into search filters + a short reply.
//  2. If Groq is not configured or fails, a built-in keyword parser does the same job.
// Only the visitor's message is sent to Groq — never any profile data.
const C = require('./constants');
const { cleanFilters, norm } = require('./search');

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const hasTamil = (s) => /[\u0B80-\u0BFF]/.test(s);

/* ---------------- Built-in keyword parser (fallback) ---------------- */

function findAlias(text, entries) {
  // entries: [{ value, words:[...] }] – longest words first so "punarpoosam" beats "poosam"
  const all = [];
  for (const e of entries) for (const w of e.words) if (w) all.push({ w: norm(w), e });
  all.sort((a, b) => b.w.length - a.w.length);
  for (const { w, e } of all) {
    if (/^[\x00-\x7F]+$/.test(w)) {
      const re = new RegExp(`(^|[^a-z])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`);
      if (re.test(text)) return { e, w };
    } else if (text.includes(w)) return { e, w };
  }
  return null;
}

function basicParse(message, current, settings) {
  let text = ' ' + norm(message) + ' ';
  const f = { ...current };
  const found = [];

  if (/(clear|reset|all profiles|show all|start over|எல்லா|அனைத்து|அனைத்தும்)/.test(text)) {
    for (const k of Object.keys(f)) delete f[k];
    found.push('reset');
  }

  // Gender
  if (/(^|[^a-z])(bride|brides|girl|girls|female|females|women|woman|ladies|daughter)([^a-z]|$)/.test(text) || /(மணமகள்|பெண்|பொண்ணு)/.test(text)) {
    f.gender = 'Female'; found.push('gender');
  } else if (/(^|[^a-z])(groom|grooms|boy|boys|male|males|men|man|son)([^a-z]|$)/.test(text) || /(மணமகன்|மாப்பிள்ளை|பையன்|ஆண்(?!டு))/.test(text)) {
    f.gender = 'Male'; found.push('gender');
  }

  // Places first (so "kanniyakumari" is not read as Kanni rasi)
  const place = findAlias(text, C.PLACE_ALIASES.map((p) => ({ value: p, words: p.k })));
  if (place) {
    text = text.replace(place.w, ' ');
    if (place.e.value.town) { f.town = place.e.value.town; delete f.district; } else { f.district = place.e.value.district; delete f.town; }
    found.push('place');
  } else {
    const dist = findAlias(text, (settings.districts || C.DISTRICTS).map((d) => ({ value: d.en, words: [d.en, d.ta] })));
    if (dist) { f.district = dist.e.value; delete f.town; text = text.replace(dist.w, ' '); found.push('district'); }
  }

  const star = findAlias(text, C.STARS.map((s) => ({ value: s.en, words: [s.en, s.ta, ...s.alias] })));
  if (star) { f.star = star.e.value; text = text.replace(star.w, ' '); found.push('star'); }
  const rasi = findAlias(text, C.RASIS.map((r) => ({ value: r.en, words: [r.en, r.ta, ...r.alias] })));
  if (rasi) { f.rasi = rasi.e.value; found.push('rasi'); }

  // Age
  let m;
  if ((m = text.match(/(\d{2})\s*(?:-|–|to|முதல்|ல இருந்து|லிருந்து)\s*(\d{2})/))) {
    f.minAge = +m[1]; f.maxAge = +m[2]; found.push('age');
  } else if ((m = text.match(/(?:below|under|less than|within|upto|up to|max)\s*(?:age\s*)?(\d{2})/)) || (m = text.match(/(\d{2})\s*(?:வயதுக்குள்|க்குள்|வயதுக்கு கீழ்|க்கு கீழ்)/))) {
    f.maxAge = +m[1]; delete f.minAge; found.push('age');
  } else if ((m = text.match(/(?:above|over|more than|after|min)\s*(?:age\s*)?(\d{2})/)) || (m = text.match(/(\d{2})\s*(?:\+|வயதுக்கு மேல்|க்கு மேல்)/))) {
    f.minAge = +m[1]; delete f.maxAge; found.push('age');
  } else if ((m = text.match(/(?:age|aged|வயது)\s*(\d{2})/)) || (m = text.match(/(\d{2})\s*(?:years|yrs|வயது)/))) {
    f.minAge = +m[1] - 1; f.maxAge = +m[1] + 1; found.push('age');
  }

  // Dosham / marital status / photo
  if (/(no dosham|without dosham|dosham illa|தோஷம் இல்லை|தோஷம் இல்லாத)/.test(text)) { f.dosham = 'No Dosham'; found.push('dosham'); }
  else if (/(chevvai|sevvai|mangal|manglik|செவ்வாய்)/.test(text)) { f.dosham = 'Chevvai Dosham'; found.push('dosham'); }
  else if (/(rahu|ketu|ராகு|கேது)/.test(text)) { f.dosham = 'Rahu-Ketu Dosham'; found.push('dosham'); }
  if (/(divorce|second marriage|மறுமணம்|விவாகரத்து)/.test(text)) { f.marital = 'Divorced'; found.push('marital'); }
  else if (/(widow|துணையை இழந்த)/.test(text)) { f.marital = 'Widowed'; found.push('marital'); }
  if (/(with photo|photo only|புகைப்படத்துடன்)/.test(text)) { f.photo = '1'; found.push('photo'); }

  // Profession / education keywords → text search
  const JOBS = [
    ['doctor', ['doctor', 'mbbs', 'மருத்துவர்', 'டாக்டர்']], ['engineer', ['engineer', 'b.e', 'பொறியாளர்', 'இன்ஜினியர்']],
    ['software', ['software', 'it job', 'சாஃப்ட்வேர்']], ['teacher', ['teacher', 'ஆசிரியர்', 'டீச்சர்']],
    ['government', ['government', 'govt', 'அரசு']], ['bank', ['bank', 'வங்கி']], ['business', ['business', 'வியாபாரம்', 'தொழில்']],
    ['nurse', ['nurse', 'செவிலியர்']], ['mba', ['mba']], ['abroad', ['abroad', 'foreign', 'வெளிநாடு']],
  ];
  const job = findAlias(text, JOBS.map(([v, w]) => ({ value: v, words: w })));
  if (job) {
    if (job.e.value === 'abroad') { f.district = 'Abroad'; delete f.town; } else f.q = job.e.value;
    found.push('job');
  }

  const ta = hasTamil(message);
  let reply;
  if (!found.length && /(register|registration|join|add my|upload|fee|cost|price|contact|phone|whatsapp|number|address|பதிவு|கட்டணம்|தொடர்பு|எண்|முகவரி)/.test(text)) {
    reply = ta
      ? `பதிவு இலவசம் — "பதிவு செய்ய" பக்கத்தில் (/register) விவரங்களை நிரப்புங்கள். சரிபார்த்த பின் வெளியிடப்படும். தொடர்புக்கு: ${settings.phone}, வாட்ஸ்அப்: ${settings.whatsapp}.`
      : `Registration is free — fill the form on the Register page (/register); profiles go live after verification. Contact ${settings.contactName || 'us'}: ${settings.phone}, WhatsApp ${settings.whatsapp}.`;
    return { reply, filters: current, intent: 'info' };
  }
  if (!found.length) {
    reply = ta
      ? 'மன்னிக்கவும், புரியவில்லை. உதா: "கடலூர் மணமகள் 22-28 வயது" அல்லது "ரோகிணி நட்சத்திரம் மணமகன்" என்று கேளுங்கள்.'
      : 'Sorry, I could not understand that. Try: "Brides in Cuddalore aged 22-28" or "Grooms with Rohini star".';
    return { reply, filters: current, intent: 'info' };
  }
  reply = found.includes('reset') && found.length === 1
    ? (ta ? 'அனைத்து வடிகட்டிகளும் நீக்கப்பட்டன. எல்லா வரன்களும் காட்டப்படுகின்றன.' : 'Cleared all filters. Showing every profile.')
    : (ta ? 'இதோ உங்கள் தேடலுக்கு பொருந்தும் வரன்கள்:' : 'Here are the profiles matching your search:');
  return { reply, filters: f, intent: 'search' };
}

/* ---------------- Groq ---------------- */

function systemPrompt(settings) {
  const stars = C.STARS.map((s) => `${s.en} (${s.ta})`).join(', ');
  const rasis = C.RASIS.map((r) => `${r.en} (${r.ta}, ${r.zodiac})`).join(', ');
  const districts = (settings.districts || C.DISTRICTS).map((d) => `${d.en} (${d.ta})`).join(', ');
  return `You are the friendly search assistant of "${settings.siteName}" (${settings.siteNameTa}), a matrimony website for the Vaniya Chettiar community in Tamil Nadu.
Your job: convert the visitor's request into search filters for bride/groom profiles. Visitors write in English, Tamil, or Tanglish (Tamil in English letters).

Respond with ONLY a JSON object, no other text:
{"intent":"search"|"info"|"reset","reply":"<short reply>","filters":{"gender":null|"Male"|"Female","star":null|"<star>","rasi":null|"<rasi>","district":null|"<district>","town":null|"<town>","minAge":null|<number>,"maxAge":null|<number>,"q":null|"<keyword>","marital":null|"Never Married"|"Divorced"|"Widowed","dosham":null|"No Dosham"|"Chevvai Dosham"|"Rahu-Ketu Dosham","photo":null|"1","jathagam":null|"1"}}

Rules:
- bride / ponnu / penn / மணமகள் / பெண் / girl = "Female". groom / mappillai / மணமகன் / மாப்பிள்ளை / boy = "Male".
- star must be exactly one of: ${stars}. Use the English name before the brackets.
- rasi must be exactly one of: ${rasis}. Use the English name before the brackets.
- district must be exactly one of: ${districts}.
- A town or city that is not a district name (e.g. Neyveli, Chidambaram, Kumbakonam, Hosur) goes in "town" with district null. Common nicknames: Trichy=Tiruchirappalli, Kovai=Coimbatore, Nellai=Tirunelveli, Pondy=Puducherry.
- Ages are whole years. "below 30" => maxAge 30. "25 to 30" => 25 and 30. "around 27" => 26 and 28.
- "dosham": "no dosham" / "தோஷம் இல்லை" => "No Dosham"; "chevvai / sevvai / mangal dosham" => "Chevvai Dosham". "marital": second marriage / divorced => "Divorced". "photo":"1" only if they ask for profiles with photos; "jathagam":"1" only if they ask for profiles with horoscope uploaded.
- "q" is for education/job keywords only (e.g. "doctor", "engineer", "teacher", "MBA", "government", "business"). Otherwise null.
- You receive the current filters. For a follow-up like "only from Cuddalore" or "age below 28", KEEP the other current filters and change only what was asked. For a clearly new search, replace them. For "show all / clear / reset", use intent "reset" with all filters null.
- If the visitor asks a general question (how to register, fees, contact, how to send horoscope), use intent "info", keep the current filters unchanged, and answer from this site info: registration form at /register.html (free; profiles appear after admin approval); contact ${settings.contactName || ''} on phone ${settings.phone}, WhatsApp ${settings.whatsapp}; address ${settings.address}.
- "reply": 1-2 short, warm sentences in the SAME language and script as the visitor (Tamil script for Tamil, English for English/Tanglish). Do NOT invent profiles, names, or counts — the website shows the results below your reply.
- Never discuss caste superiority or anything unrelated to finding a match; politely steer back.`;
}

async function askGroq({ message, history, filters, settings }) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error('GROQ_API_KEY not set');
  const messages = [{ role: 'system', content: systemPrompt(settings) }];
  for (const h of (Array.isArray(history) ? history : []).slice(-6)) {
    if (h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string') {
      messages.push({ role: h.role, content: h.content.slice(0, 600) });
    }
  }
  messages.push({ role: 'user', content: `Current filters: ${JSON.stringify(filters)}\nVisitor message: ${message}` });

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const r = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        messages, temperature: 0.2, max_tokens: 500,
        response_format: { type: 'json_object' },
      }),
      signal: ctrl.signal,
    });
    if (!r.ok) throw new Error(`Groq HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
    const j = await r.json();
    const out = JSON.parse(j.choices?.[0]?.message?.content || '{}');
    return out;
  } finally { clearTimeout(timer); }
}

async function handleChat({ message, history, filters, settings }) {
  const current = cleanFilters(filters, settings);
  try {
    const ai = await askGroq({ message, history, filters: current, settings });
    const intent = ['search', 'info', 'reset'].includes(ai.intent) ? ai.intent : 'search';
    let next;
    if (intent === 'info') next = current;
    else if (intent === 'reset') next = {};
    else next = cleanFilters(ai.filters || {}, settings);
    const reply = typeof ai.reply === 'string' && ai.reply.trim() ? ai.reply.trim().slice(0, 800) : '';
    return { reply: reply || (hasTamil(message) ? 'இதோ பொருந்தும் வரன்கள்:' : 'Here are the matching profiles:'), filters: next, intent, source: 'ai' };
  } catch (e) {
    if (process.env.GROQ_API_KEY) console.warn('Groq failed, using basic parser:', e.message);
    const r = basicParse(message, current, settings);
    return { ...r, filters: cleanFilters(r.filters, settings), source: 'basic' };
  }
}

module.exports = { handleChat, basicParse };
