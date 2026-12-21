/* Admin panel: login, manage profiles, settings */
(async () => {
  const { $, $$, esc, api } = VC;
  let token = localStorage.getItem('vc_admin');
  let all = [];
  let editing = null;
  let formCtl = null;

  try { await VC.init(); } catch { document.body.insertAdjacentHTML('beforeend', '<div class="alert err" style="margin:1rem">Cannot reach server.</div>'); return; }

  const aapi = (url, opts = {}) => api(url, { ...opts, headers: { ...(opts.headers || {}), Authorization: 'Bearer ' + token } })
    .catch((e) => { if (e.status === 401) showLogin(); throw e; });
  const alertBox = (el, type, msg) => { el.innerHTML = msg ? `<div class="alert ${type}">${esc(msg)}</div>` : ''; };

  /* ---------- login ---------- */
  function showLogin() {
    token = null; localStorage.removeItem('vc_admin');
    $('#loginView').hidden = false; $('#appView').hidden = true; $('#logout').hidden = true;
    setTimeout(() => $('#pw').focus(), 50);
  }
  function showApp() {
    $('#loginView').hidden = true; $('#appView').hidden = false; $('#logout').hidden = false;
    loadList();
  }
  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const r = await api('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('#pw').value }) });
      token = r.token; localStorage.setItem('vc_admin', token); $('#pw').value = '';
      alertBox($('#loginMsg'), '', '');
      showApp();
    } catch (err) { alertBox($('#loginMsg'), 'err', err.message); }
  });
  $('#logout').addEventListener('click', showLogin);

  /* ---------- tabs ---------- */
  function tab(name) {
    $$('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
    ['list', 'form', 'settings'].forEach((n) => { $('#tab-' + n).hidden = n !== name; });
    if (name === 'settings') loadSettings();
    window.scrollTo({ top: 0 });
  }
  $('.tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tab === 'form') openForm(null); else tab(b.dataset.tab);
  });

  /* ---------- list ---------- */
  async function loadList() {
    try {
      const r = await aapi('/api/admin/profiles');
      all = r.items;
      const s = r.stats;
      $('#stats').innerHTML = [['Total', s.total], ['Visible', s.approved], ['Pending', s.pending], ['Brides', s.female], ['Grooms', s.male]]
        .map(([k, v]) => `<div class="stat"><b>${v}</b><span>${k}</span></div>`).join('');
      $('#demoBtn').hidden = !s.demo;
      $('#demoBtn').textContent = `Remove ${s.demo} sample profiles`;
      drawList();
    } catch (e) { if (e.status !== 401) VC.toast(e.message); }
  }
  function drawList() {
    const q = $('#aq').value.trim().toLowerCase();
    const st = $('#astatus').value;
    const g = $('#agender').value;
    const rows = all.filter((p) => (!st || p.status === st) && (!g || p.gender === g)
      && (!q || [p.id, p.name, p.town, p.district, p.phone, p.whatsapp, p.occupation, p.education].join(' ').toLowerCase().includes(q)));
    $('#alist').innerHTML = rows.length ? rows.map((p) => `<div class="a-row" data-id="${esc(p.id)}">
        <img src="${esc(VC.photoOf(p))}" alt="">
        <div class="t"><b>${esc(p.name)} <span class="st ${p.status}">${p.status}</span>${p.demo ? ' <span class="st hidden">sample</span>' : ''}</b>
          <span>${esc(p.id)} · ${p.gender === 'Female' ? 'Bride' : 'Groom'} · ${p.age} yrs · ${esc(p.star)} / ${esc(p.rasi)} · ${esc([p.town, p.district].filter(Boolean).join(', '))}${p.phone ? ' · ☎ ' + esc(p.phone) : ''}</span></div>
        <div class="a-acts">
          ${p.status !== 'approved' ? '<button class="btn btn-sm" data-act="approve" style="background:var(--green)">Approve</button>' : '<button class="btn btn-ghost btn-sm" data-act="hide">Hide</button>'}
          <button class="btn btn-ghost btn-sm" data-act="edit">Edit</button>
          ${p.status === 'approved' ? `<a class="btn btn-ghost btn-sm" href="/#p=${esc(p.id)}" target="_blank">View</a>` : ''}
          <button class="btn btn-ghost btn-sm" data-act="del" style="color:#b3261e">Delete</button>
        </div></div>`).join('')
      : '<div class="empty"><b>No profiles</b>Try another search or add a new profile.</div>';
  }
  ['#aq', '#astatus', '#agender'].forEach((s) => $(s).addEventListener('input', drawList));
  $('#alist').addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-act]'); if (!b) return;
    const id = b.closest('.a-row').dataset.id;
    const p = all.find((x) => x.id === id);
    const act = b.dataset.act;
    try {
      if (act === 'edit') return openForm(p);
      if (act === 'approve' || act === 'hide') {
        await aapi(`/api/admin/profiles/${id}/status`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: act === 'approve' ? 'approved' : 'hidden' }) });
        VC.toast(act === 'approve' ? `${id} is now visible on the website` : `${id} hidden`);
      }
      if (act === 'del') {
        if (!confirm(`Delete ${p.name} (${id}) permanently? Photos and jathagam will also be deleted.`)) return;
        await aapi(`/api/admin/profiles/${id}`, { method: 'DELETE' });
        VC.toast(`${id} deleted`);
      }
      loadList();
    } catch (err) { VC.toast(err.message); }
  });
  $('#addBtn').addEventListener('click', () => openForm(null));
  $('#demoBtn').addEventListener('click', async () => {
    if (!confirm('Remove all sample (demo) profiles? Real profiles are not affected.')) return;
    const r = await aapi('/api/admin/remove-demo', { method: 'POST' });
    VC.toast(`${r.removed} sample profiles removed`);
    loadList();
  });
  $('#backupBtn').addEventListener('click', async () => {
    try {
      const r = await fetch('/api/admin/backup', { headers: { Authorization: 'Bearer ' + token } });
      if (!r.ok) throw new Error('Backup failed');
      const blob = await r.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `varan-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch (e) { VC.toast(e.message); }
  });

  /* ---------- add / edit form ---------- */
  function openForm(p) {
    editing = p;
    $('#formTitle').textContent = p ? `Edit ${p.name} (${p.id})` : 'Add profile';
    alertBox($('#formMsg'), '', '');
    formCtl = VC.renderProfileForm($('#pfields'), p, { admin: true });
    tab('form');
  }
  $('#cancelBtn').addEventListener('click', () => tab('list'));
  $('#pform').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const bad = Array.from(f.querySelectorAll('[required]')).find((el) => !el.value.trim());
    if (bad) { alertBox($('#formMsg'), 'err', 'Please fill all required fields (*).'); bad.focus(); return; }
    const btn = $('#saveBtn');
    btn.disabled = true; btn.textContent = 'Saving…';
    try {
      const fd = await formCtl.getFormData(f);
      const r = await aapi(editing ? `/api/admin/profiles/${editing.id}` : '/api/admin/profiles', { method: editing ? 'PUT' : 'POST', body: fd });
      VC.toast(`Saved ${r.name} (${r.id})`);
      await loadList();
      tab('list');
    } catch (err) {
      alertBox($('#formMsg'), 'err', err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally { btn.disabled = false; btn.textContent = 'Save profile'; }
  });

  /* ---------- settings ---------- */
  async function loadSettings() {
    try {
      const s = await aapi('/api/admin/settings');
      const f = $('#sform');
      for (const el of f.elements) {
        if (!el.name) continue;
        if (el.type === 'checkbox') el.checked = !!s[el.name]; else el.value = s[el.name] || '';
      }
      $('#s_districts').value = (s.districts || []).map((d) => `${d.en} | ${d.ta || ''}`).join('\n');
    } catch (e) { if (e.status !== 401) VC.toast(e.message); }
  }
  $('#sform').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {};
    for (const el of e.target.elements) {
      if (!el.name) continue;
      body[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    }
    body.districts = $('#s_districts').value.split('\n').map((l) => l.split('|')).filter((x) => x[0] && x[0].trim())
      .map(([en, ta]) => ({ en: en.trim(), ta: (ta || '').trim() }));
    try {
      await aapi('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      alertBox($('#setMsg'), 'ok', 'Settings saved. Changes are live on the website now.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      loadSettings();
    } catch (err) { alertBox($('#setMsg'), 'err', err.message); }
  });
  $('#pwForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const r = await aapi('/api/admin/password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ current: $('#pwCur').value, next: $('#pwNew').value }) });
      token = r.token; localStorage.setItem('vc_admin', token);
      e.target.reset();
      alertBox($('#pwMsg'), 'ok', 'Password changed.');
    } catch (err) { alertBox($('#pwMsg'), 'err', err.message); }
  });

  if (token) showApp(); else showLogin();
})();
