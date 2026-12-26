/* Home page: browse + filters + profile view + AI chat */
(async () => {
  const { $, $$, esc, t, icon, api, lbl } = VC;
  const FKEYS = ['gender', 'star', 'rasi', 'district', 'town', 'minAge', 'maxAge', 'marital', 'dosham', 'photo', 'jathagam', 'q'];
  const PAGE = 24;
  const st = { filters: {}, sort: 'newest', page: 1, total: 0, loading: false, reqId: 0 };

  let meta;
  try { meta = await VC.init(); } catch (e) {
    $('#grid').innerHTML = `<div class="empty"><b>Could not connect to the server.</b>Please check your internet and reload.</div>`;
    return;
  }

  // icons
  $('#heroAiIcon').innerHTML = icon('spark');
  $('#filterIcon').innerHTML = icon('filter');
  $('#filterIcon2').innerHTML = icon('filter');
  $('#closeFilters').innerHTML = icon('close');
  $('#fabIcon').innerHTML = icon('spark');
  $('#chatClose').innerHTML = icon('close');
  $('#chatSend').innerHTML = icon('send');
  $('#dlgClose').innerHTML = icon('close');
  $('#dlgShare').innerHTML = icon('share');
  $('#icPhone').innerHTML = icon('phone');
  $('#icMail').innerHTML = icon('mail');
  $('#icPin').innerHTML = icon('pin');
  $('#icWa').innerHTML = icon('wa');
  $('#year').textContent = new Date().getFullYear();
  $('#nAll').textContent = meta.counts.total;
  $('#nF').textContent = meta.counts.female;
  $('#nM').textContent = meta.counts.male;

  // Animated "verified profiles" counter
  (function countUp(el, to) {
    const t0 = performance.now();
    const step = (now) => { const k = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  })($('#tTotal'), meta.counts.total);

  // Hero collage + featured rail (profiles that have photos)
  api('/api/profiles?photo=1&limit=24').then((d) => {
    const items = d.items;
    if (!items.length) return;
    const brides = items.filter((p) => p.gender === 'Female');
    const grooms = items.filter((p) => p.gender === 'Male');
    const mix = [];
    for (let i = 0; mix.length < 6 && (brides[i] || grooms[i]); i++) { if (brides[i]) mix.push(brides[i]); if (grooms[i]) mix.push(grooms[i]); }
    $('#heroCollage').innerHTML = mix.slice(0, 6).map((p, i) => `<div class="hc hc${i}"><img src="${esc(p.photos[0])}" alt=""></div>`).join('');
    $('#featuredRail').innerHTML = items.slice(0, 14).map((p) => `<button type="button" class="feat-card" data-id="${esc(p.id)}">
      <img loading="lazy" src="${esc(p.photos[0])}" alt="">
      <span class="fc-info"><b>${esc(p.name)}</b><small>${p.age} ${esc(t('yrs'))} · ${esc(lbl('stars', p.star))} · ${esc(p.town || lbl('districts', p.district))}</small></span>
    </button>`).join('');
    $('#featuredSec').hidden = false;
    $('#featuredRail').addEventListener('click', (e) => { const c = e.target.closest('.feat-card'); if (c) openProfile(c.dataset.id); });
  }).catch(() => {});

  /* ---------- filter controls ---------- */
  function fillSelects() {
    const any = `<option value="">${esc(t('any'))}</option>`;
    const cur = st.filters;
    $('#fGender').innerHTML = any + `<option value="Female">${esc(t('brides'))}</option><option value="Male">${esc(t('grooms'))}</option>`;
    $('#fRasi').innerHTML = any + meta.rasis.map((r) => `<option value="${esc(r.en)}">${esc(r.en)} (${esc(r.zodiac)}) · ${esc(r.ta)}</option>`).join('');
    $('#fMarital').innerHTML = any + meta.marital.map((m) => `<option value="${esc(m.en)}">${esc(VC.both(m))}</option>`).join('');
    $('#fDosham').innerHTML = any + meta.dosham.map((m) => `<option value="${esc(m.en)}">${esc(VC.both(m))}</option>`).join('');
    $('#fDistrict').innerHTML = any + meta.districts.map((d) => `<option value="${esc(d.en)}">${esc(VC.both(d))}</option>`).join('');
    let ages = '';
    for (let a = 18; a <= 60; a++) ages += `<option value="${a}">${a}</option>`;
    $('#fMin').innerHTML = `<option value="">${esc(t('from'))}</option>` + ages;
    $('#fMax').innerHTML = `<option value="">${esc(t('to'))}</option>` + ages;
    st.filters = cur;
    syncControls();
  }

  // The star list follows the chosen rasi (each star belongs to one or two rasis)
  function fillStars() {
    const r = st.filters.rasi;
    const list = meta.stars.filter((s) => !r || s.rasis.includes(r));
    $('#fStar').innerHTML = `<option value="">${esc(t('any'))}</option>` + list.map((s) => `<option value="${esc(s.en)}">${esc(VC.both(s))}</option>`).join('');
  }

  function syncControls() {
    fillStars();
    $$('[data-f]').forEach((el) => {
      const v = st.filters[el.dataset.f];
      if (el.type === 'checkbox') el.checked = v === '1'; else el.value = v != null ? v : '';
    });
    $$('#genderTabs button').forEach((b) => b.classList.toggle('on', (st.filters.gender || '') === b.dataset.g));
    $('#quickQ').value = st.filters.q || '';
    $('#sort').value = st.sort;
    const n = Object.keys(st.filters).length;
    $('#fCount').textContent = n ? ` (${n})` : '';
  }

  function readUrl() {
    const u = new URLSearchParams(location.search);
    st.filters = {};
    for (const k of FKEYS) if (u.get(k)) st.filters[k] = u.get(k);
    if (u.get('sort')) st.sort = u.get('sort');
  }
  function writeUrl() {
    const u = new URLSearchParams();
    for (const k of FKEYS) if (st.filters[k] != null && st.filters[k] !== '') u.set(k, st.filters[k]);
    if (st.sort !== 'newest') u.set('sort', st.sort);
    const qs = u.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
  }

  function setFilter(k, v) {
    if (v === '' || v == null) delete st.filters[k]; else st.filters[k] = v;
    syncControls();
    load(true);
  }
  function setFilters(obj) {
    st.filters = {};
    for (const k of FKEYS) if (obj[k] != null && obj[k] !== '') st.filters[k] = String(obj[k]);
    syncControls();
    load(true);
  }

  /* ---------- results ---------- */
  function chipLabel(k, v) {
    switch (k) {
      case 'gender': return v === 'Female' ? t('brides') : t('grooms');
      case 'star': return `${t('star')}: ${lbl('stars', v)}`;
      case 'rasi': return `${t('rasi')}: ${lbl('rasis', v)}`;
      case 'district': return lbl('districts', v);
      case 'town': return v;
      case 'minAge': return `${t('age')} ≥ ${v}`;
      case 'maxAge': return `${t('age')} ≤ ${v}`;
      case 'q': return `“${v}”`;
      case 'marital': return lbl('marital', v);
      case 'dosham': return lbl('dosham', v);
      case 'photo': return t('withPhoto');
      case 'jathagam': return t('withJathagam');
      default: return v;
    }
  }
  function drawChips() {
    const keys = Object.keys(st.filters);
    $('#chips').innerHTML = keys.map((k) => `<span class="chip">${esc(chipLabel(k, st.filters[k]))}<button type="button" data-k="${k}" aria-label="Remove">×</button></span>`).join('')
      + (keys.length > 1 ? `<button type="button" class="chip-clear" data-clear>${esc(t('clearAll'))}</button>` : '');
  }

  function card(p) {
    const place = [p.town, lbl('districts', p.district)].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', ');
    return `<article class="card" data-id="${esc(p.id)}" tabindex="0" role="button" aria-label="${esc(p.name)} ${esc(p.id)}">
      <div class="card-img"><img loading="lazy" src="${esc(VC.photoOf(p))}" alt=""><span class="badge">${esc(p.id)}</span>${p.featured ? '<span class="feat">★</span>' : ''}
        <button type="button" class="heart${SL.has(p.id) ? ' on' : ''}" data-heart="${esc(p.id)}" aria-label="${esc(t('shortlist'))}">♥</button>
        <span class="vbadge">✓ ${esc(t('verified'))}</span></div>
      <div class="card-body">
        <h3>${esc(p.name)}</h3>
        <p class="meta">${p.age} ${esc(t('yrs'))}${p.height ? ' · ' + esc(p.height) : ''} · ${esc(t(p.gender))}</p>
        <ul class="facts">
          <li>${icon('star')}<span>${esc(lbl('stars', p.star))} · ${esc(lbl('rasis', p.rasi))}</span></li>
          ${p.education ? `<li>${icon('cap')}<span>${esc(p.education)}</span></li>` : ''}
          ${p.occupation ? `<li>${icon('bag')}<span>${esc(p.occupation)}</span></li>` : ''}
          <li>${icon('pin')}<span>${esc(place)}</span></li>
        </ul>
        <span class="btn btn-sm btn-ghost">${esc(t('viewProfile'))}</span>
      </div></article>`;
  }

  /* ---------- shortlist (saved on this phone/computer) ---------- */
  const SL = new Set(JSON.parse(localStorage.getItem('vc_sl') || '[]'));
  const saveSL = () => { localStorage.setItem('vc_sl', JSON.stringify([...SL])); $('#slCount').textContent = SL.size; };
  function toggleSL(id) {
    if (SL.has(id)) SL.delete(id); else { SL.add(id); VC.toast(`♥ ${t('shortlisted')}`); }
    saveSL();
    $$(`[data-heart="${id}"]`).forEach((b) => b.classList.toggle('on', SL.has(id)));
  }
  saveSL();
  async function showShortlist() {
    st.reqId++;
    $('#chips').innerHTML = `<span class="chip">♥ ${esc(t('slTitle'))}<button type="button" data-clear aria-label="Close">×</button></span>`;
    const items = (await Promise.all([...SL].map((id) => api('/api/profiles/' + id).catch(() => null)))).filter(Boolean);
    $('#grid').innerHTML = items.map(card).join('');
    $('#count').textContent = items.length;
    $('#empty').hidden = true;
    if (!items.length) $('#grid').innerHTML = `<div class="empty" style="grid-column:1/-1"><b>${esc(t('slTitle'))}</b>${esc(t('slEmpty'))}</div>`;
    $('#more').hidden = true;
    $('#browse').scrollIntoView({ behavior: 'smooth' });
  }
  $('#slBtn').addEventListener('click', showShortlist);

  async function load(reset) {
    if (reset) { st.page = 1; writeUrl(); drawChips(); }
    const my = ++st.reqId;
    const u = new URLSearchParams({ ...st.filters, sort: st.sort, page: st.page, limit: PAGE });
    const grid = $('#grid');
    if (reset) grid.innerHTML = '<div class="skeleton"></div>'.repeat(4);
    $('#more').disabled = true;
    try {
      const data = await api('/api/profiles?' + u);
      if (my !== st.reqId) return;
      st.total = data.total;
      const html = data.items.map(card).join('');
      if (reset) grid.innerHTML = html; else grid.insertAdjacentHTML('beforeend', html);
      $('#count').textContent = data.total;
      $('#doneCount').textContent = data.total;
      $('#empty').hidden = data.total > 0;
      $('#more').hidden = st.page * PAGE >= data.total;
    } catch (e) {
      if (my === st.reqId) grid.innerHTML = `<div class="empty"><b>${esc(e.message)}</b></div>`;
    } finally { $('#more').disabled = false; }
  }

  /* ---------- profile dialog ---------- */
  const dlg = $('#profileDlg');
  let current = null;
  function kv(rows) {
    const r = rows.filter(([, v]) => v != null && v !== '');
    return r.length ? `<dl class="kv">${r.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '';
  }
  function fmtDate(d) {
    if (!d) return '';
    const [y, m, day] = d.split('-');
    return `${day}-${m}-${y}`;
  }
  function renderProfile(p) {
    const s = meta.settings;
    const photos = p.photos && p.photos.length ? p.photos : [VC.avatar(p)];
    const wa = VC.waLink(`Vanakkam, I am interested in profile ${p.id} (${p.name}) on ${s.siteName}. Please share more details.`);
    const sec = (title, body) => (body ? `<div class="sec"><h3>${esc(title)}</h3>${body}</div>` : '');
    $('#dlgId').textContent = `${t('id')}: ${p.id}`;
    $('#dlgBody').innerHTML = `<div class="pf">
      <div>
        <div class="pf-photo"><img id="mainPhoto" src="${esc(photos[0])}" alt="${esc(p.name)}"></div>
        ${photos.length > 1 ? `<div class="thumbs">${photos.map((u, i) => `<button type="button" class="${i ? '' : 'on'}" data-src="${esc(u)}"><img src="${esc(u)}" alt=""></button>`).join('')}</div>` : ''}
        <div class="pf-actions">
          <a class="btn btn-wa" href="${esc(wa)}" target="_blank" rel="noopener">${icon('wa')} ${esc(t('enquire'))}</a>
          ${p.jathagam ? `<a class="btn btn-gold" href="${esc(p.jathagam.url)}" target="_blank" rel="noopener">${icon('doc')} ${esc(t('jathagam'))}</a>` : ''}
          ${s.showContact && p.phone ? `<a class="btn btn-ghost" href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}">${icon('phone')} ${esc(t('call'))} ${esc(p.contactName || '')}</a>` : ''}
          <button type="button" class="btn btn-ghost${SL.has(p.id) ? ' on' : ''}" data-heart="${esc(p.id)}">♥ ${esc(t('shortlist'))}</button>
          <button type="button" class="btn btn-ghost" data-share>${icon('share')} ${esc(t('share'))}</button>
        </div>
        <div class="pf-pm">
          <h4>✨ ${esc(t('pmYour'))}</h4>
          <div class="pf-pm-row">
            <select id="dpStar" aria-label="${esc(t('pmYourStar'))}"><option value="">${esc(t('pmYourStar'))}</option>${meta.stars.map((x) => `<option value="${esc(x.en)}">${esc(VC.both(x))}</option>`).join('')}</select>
            <select id="dpRasi" aria-label="${esc(t('pmYourRasi'))}"><option value="">${esc(t('pmYourRasi'))}</option>${meta.rasis.map((x) => `<option value="${esc(x.en)}">${esc(VC.both(x))}</option>`).join('')}</select>
          </div>
          <div id="dpOut"></div>
        </div>
      </div>
      <div>
        ${p.demo ? `<div class="demo-note">${esc(t('demoNote'))}</div>` : ''}
        <h2>${esc(p.name)} <span class="vtag">✓ ${esc(t('verified'))}</span></h2>
        <p class="sub">${p.age} ${esc(t('yrs'))} · ${esc(t('born'))} ${p.birthYear || ''} · ${esc(t(p.gender))}</p>
        <div class="pills">
          <span class="pill gold">${icon('star')} ${esc(lbl('stars', p.star))}</span>
          <span class="pill gold">${esc(lbl('rasis', p.rasi))}</span>
          <span class="pill">${icon('pin')} ${esc([p.town, lbl('districts', p.district)].filter(Boolean).join(', '))}</span>
          ${p.maritalStatus ? `<span class="pill">${esc(lbl('marital', p.maritalStatus))}</span>` : ''}
        </div>
        ${sec(t('basic'), kv([[t('dob'), fmtDate(p.dob)], [t('birthTime'), p.birthTime], [t('birthPlace'), p.birthPlace], [t('height'), p.height], [t('complexion'), lbl('complexion', p.complexion)]]))}
        ${sec(t('horoscope'), kv([[t('star'), lbl('stars', p.star)], [t('rasi'), `${lbl('rasis', p.rasi)} (${(meta.rasis.find((r) => r.en === p.rasi) || {}).zodiac || ''})`], [t('lagnam'), lbl('rasis', p.lagnam)], [t('dosham'), lbl('dosham', p.dosham)], [t('kulam'), p.kulam]]) + VC.jathagamChart(p))}
        ${sec(t('eduJob'), kv([[t('education'), p.education], [t('occupation'), p.occupation], [t('workPlace'), p.workPlace], [t('income'), p.income]]))}
        ${sec(t('family'), kv([[t('father'), [p.fatherName, p.fatherOccupation].filter(Boolean).join(' — ')], [t('mother'), [p.motherName, p.motherOccupation].filter(Boolean).join(' — ')], [t('siblings'), p.siblings], [t('nativePlace'), p.nativePlace]]))}
        ${p.about ? sec(t('aboutMe'), `<p>${esc(p.about)}</p>`) : ''}
        ${p.expectations ? sec(t('expect'), `<p>${esc(p.expectations)}</p>`) : ''}
        <div class="sec"><h3>${esc(t('similar'))}</h3><div class="mini-list" id="similar"></div></div>
      </div></div>`;
    // Porutham with the visitor's own star: profile is bride → visitor is groom, and vice versa
    const runPm = () => {
      const s = $('#dpStar').value; let r = $('#dpRasi').value;
      const sd = meta.stars.find((x) => x.en === s);
      if (s && !r && sd && sd.rasis.length === 1) { r = sd.rasis[0]; $('#dpRasi').value = r; }
      if (!s || !r) { $('#dpOut').innerHTML = ''; return; }
      const res = p.gender === 'Female' ? Porutham.match(p.star, p.rasi, s, r) : Porutham.match(s, r, p.star, p.rasi);
      $('#dpOut').innerHTML = Porutham.render(res, VC.getLang());
    };
    $('#dpStar').addEventListener('change', runPm);
    $('#dpRasi').addEventListener('change', runPm);
    // Similar profiles: same gender, same district first
    api(`/api/profiles?gender=${p.gender}&district=${encodeURIComponent(p.district)}&limit=8`).then(async (d) => {
      let items = d.items.filter((x) => x.id !== p.id);
      if (items.length < 4) items = items.concat((await api(`/api/profiles?gender=${p.gender}&limit=10`)).items.filter((x) => x.id !== p.id && !items.some((y) => y.id === x.id)));
      const box = $('#similar'); if (!box) return;
      box.innerHTML = items.slice(0, 6).map((x) => `<button type="button" class="mini" data-id="${esc(x.id)}"><img src="${esc(VC.photoOf(x))}" alt=""><div><b>${esc(x.name)}</b>${x.age} ${esc(t('yrs'))} · ${esc(lbl('stars', x.star))}<br>${esc(x.town || lbl('districts', x.district))}</div></button>`).join('');
    }).catch(() => {});
  }
  async function openProfile(id, push = true) {
    try {
      const p = await api('/api/profiles/' + encodeURIComponent(id));
      current = p;
      renderProfile(p);
      if (!dlg.open) dlg.showModal();
      dlg.scrollTop = 0;
      if (push) history.replaceState(null, '', location.pathname + location.search + '#p=' + p.id);
    } catch (e) { VC.toast(e.message); }
  }
  function closeProfile() {
    if (dlg.open) dlg.close();
  }
  dlg.addEventListener('close', () => {
    current = null;
    if (location.hash.startsWith('#p=')) history.replaceState(null, '', location.pathname + location.search);
  });
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) return closeProfile(); // backdrop
    const th = e.target.closest('.thumbs button');
    if (th) { $('#mainPhoto').src = th.dataset.src; $$('.thumbs button').forEach((b) => b.classList.toggle('on', b === th)); }
    if (e.target.closest('[data-share]')) share();
    const h = e.target.closest('[data-heart]');
    if (h) toggleSL(h.dataset.heart);
    const sim = e.target.closest('#similar .mini');
    if (sim) openProfile(sim.dataset.id);
  });
  $('#dlgClose').addEventListener('click', closeProfile);
  $('#dlgShare').addEventListener('click', share);
  async function share() {
    if (!current) return;
    const url = `${location.origin}/#p=${current.id}`;
    const text = `${current.name} (${current.id}) — ${current.age} ${t('yrs')}, ${lbl('stars', current.star)}, ${lbl('districts', current.district)}`;
    if (navigator.share) { try { await navigator.share({ title: meta.settings.siteName, text, url }); } catch { /* cancelled */ } return; }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); VC.toast(t('copied')); } catch { prompt('Copy link', url); }
  }
  function openFromHash() {
    const m = location.hash.match(/^#p=([\w-]+)/);
    if (m) openProfile(m[1], false);
  }
  window.addEventListener('hashchange', openFromHash);

  /* ---------- events ---------- */
  $('#grid').addEventListener('click', (e) => {
    const h = e.target.closest('[data-heart]');
    if (h) { e.stopPropagation(); toggleSL(h.dataset.heart); return; }
    const c = e.target.closest('.card'); if (c) openProfile(c.dataset.id);
  });

  /* ---------- homepage Porutham checker ---------- */
  const starOpts = meta.stars.map((x) => `<option value="${esc(x.en)}">${esc(VC.both(x))}</option>`).join('');
  const rasiOpts = meta.rasis.map((x) => `<option value="${esc(x.en)}">${esc(x.en)} (${esc(x.zodiac)}) · ${esc(x.ta)}</option>`).join('');
  $('#pmGS').innerHTML = `<option value="">⭐ ${esc(t('star'))}</option>` + starOpts;
  $('#pmBS').innerHTML = `<option value="">⭐ ${esc(t('star'))}</option>` + starOpts;
  $('#pmGR').innerHTML = `<option value="">♈ ${esc(t('rasi'))}</option>` + rasiOpts;
  $('#pmBR').innerHTML = `<option value="">♈ ${esc(t('rasi'))}</option>` + rasiOpts;
  [['#pmGS', '#pmGR'], ['#pmBS', '#pmBR']].forEach(([s, r]) => $(s).addEventListener('change', () => {
    const sd = meta.stars.find((x) => x.en === $(s).value);
    if (sd && (!$(r).value || !sd.rasis.includes($(r).value))) $(r).value = sd.rasis[0];
  }));
  $('#pmBtn').addEventListener('click', () => {
    const v = ['#pmGS', '#pmGR', '#pmBS', '#pmBR'].map((s) => $(s).value);
    if (v.some((x) => !x)) { VC.toast(VC.getLang() === 'ta' ? 'நட்சத்திரம் & ராசி தேர்வு செய்யவும்' : 'Please select both stars and rasis'); return; }
    $('#pmOut').innerHTML = Porutham.render(Porutham.match(...v), VC.getLang());
    $('#pmOut').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('#grid').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { const c = e.target.closest('.card'); if (c) { e.preventDefault(); openProfile(c.dataset.id); } } });
  $('#more').addEventListener('click', () => { st.page++; load(false); });
  $('#sort').addEventListener('change', (e) => { st.sort = e.target.value; load(true); });
  $('#genderTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setFilter('gender', b.dataset.g); });
  $('#quickForm').addEventListener('submit', (e) => {
    e.preventDefault();
    setFilter('q', $('#quickQ').value.trim());
    $('#browse').scrollIntoView({ behavior: 'smooth' });
  });
  let deb;
  $$('[data-f]').forEach((el) => {
    const ev = el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input';
    el.addEventListener(ev, () => {
      clearTimeout(deb);
      const run = () => {
        if (el.type === 'checkbox') return setFilter(el.dataset.f, el.checked ? '1' : '');
        if (el.dataset.f === 'rasi' && el.value && st.filters.star) {
          const s = meta.stars.find((x) => x.en === st.filters.star);
          if (s && !s.rasis.includes(el.value)) delete st.filters.star; // star not in this rasi
        }
        setFilter(el.dataset.f, el.value.trim());
      };
      if (ev === 'input') deb = setTimeout(run, 350); else run();
    });
  });
  $('#chips').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-clear')) setFilters({}); else setFilter(b.dataset.k, '');
  });
  $('#resetBtn').addEventListener('click', () => setFilters({}));

  // mobile filter sheet
  const sheet = $('#filters'); const back = $('#sheetBackdrop');
  const openSheet = () => { sheet.classList.add('open'); back.hidden = false; document.body.style.overflow = 'hidden'; };
  const closeSheet = () => { sheet.classList.remove('open'); back.hidden = true; document.body.style.overflow = ''; };
  $('#openFilters').addEventListener('click', openSheet);
  $('#closeFilters').addEventListener('click', closeSheet);
  $('#doneFilters').addEventListener('click', () => { closeSheet(); $('#browse').scrollIntoView({ behavior: 'smooth' }); });
  back.addEventListener('click', closeSheet);

  document.addEventListener('langchange', () => { fillSelects(); load(true); if (current) renderProfile(current); });

  /* ---------- AI chat ---------- */
  const chat = $('#chat'); const log = $('#chatLog'); const input = $('#chatIn');
  const chatHistory = [];
  let greeted = false;
  function bubble(cls, html) {
    const d = document.createElement('div');
    d.className = 'msg ' + cls; d.innerHTML = html;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
    return d;
  }
  function greet() {
    if (greeted) return; greeted = true;
    bubble('bot', esc(t('aiHello')));
    const sug = document.createElement('div');
    sug.className = 'suggest';
    sug.innerHTML = ['sug1', 'sug2', 'sug3', 'sug4'].map((k) => `<button type="button">${esc(t(k))}</button>`).join('');
    sug.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { sug.remove(); send(b.textContent); } });
    log.appendChild(sug);
  }
  function openChat() {
    chat.hidden = false; $('#chatFab').hidden = true; greet();
    if (window.innerWidth <= 560) document.body.style.overflow = 'hidden';
    setTimeout(() => input.focus(), 50);
  }
  function closeChat() { chat.hidden = true; $('#chatFab').hidden = false; document.body.style.overflow = ''; }
  $('#chatFab').addEventListener('click', openChat);
  $('#heroAi').addEventListener('click', openChat);
  $('#chatClose').addEventListener('click', closeChat);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !chat.hidden && !dlg.open) closeChat(); });

  let busy = false;
  async function send(text) {
    text = String(text || '').trim();
    if (!text || busy) return;
    busy = true;
    bubble('me', esc(text));
    input.value = '';
    const typing = bubble('bot', '<span class="typing"><i></i><i></i><i></i></span>');
    try {
      const r = await api('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: chatHistory.slice(-6), filters: st.filters }),
      });
      typing.remove();
      chatHistory.push({ role: 'user', content: text }, { role: 'assistant', content: r.reply });
      let html = esc(r.reply);
      if (r.intent !== 'info') {
        html += `<span class="found">${r.total} ${esc(t('found'))}</span>`;
        setFilters(r.filters || {});
      }
      const b = bubble('bot', html);
      if (r.intent !== 'info' && r.items && r.items.length) {
        const list = document.createElement('div');
        list.className = 'mini-list';
        list.innerHTML = r.items.map((p) => `<button type="button" class="mini" data-id="${esc(p.id)}"><img src="${esc(VC.photoOf(p))}" alt=""><div><b>${esc(p.name)}</b>${p.age} ${esc(t('yrs'))} · ${esc(lbl('stars', p.star))}<br>${esc(p.town || lbl('districts', p.district))}</div></button>`).join('');
        list.addEventListener('click', (e) => { const m = e.target.closest('.mini'); if (m) openProfile(m.dataset.id); });
        b.appendChild(list);
        if (r.total > 0) {
          const all = document.createElement('button');
          all.type = 'button'; all.className = 'btn btn-sm'; all.style.marginTop = '.4rem';
          all.textContent = `${t('showAll')} (${r.total})`;
          all.addEventListener('click', () => { closeChat(); $('#browse').scrollIntoView({ behavior: 'smooth' }); });
          b.appendChild(all);
        }
      }
      log.scrollTop = log.scrollHeight;
    } catch (e) {
      typing.remove();
      bubble('bot', esc(e.status === 429 ? e.message : t('aiErr')));
    } finally { busy = false; }
  }
  $('#chatForm').addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });

  /* ---------- start ---------- */
  readUrl();
  fillSelects();
  load(true);
  openFromHash();
})();
