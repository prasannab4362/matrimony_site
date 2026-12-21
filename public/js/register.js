/* Register page */
  (async () => {
    const { $, esc } = VC;
    document.getElementById('year').textContent = new Date().getFullYear();
    let meta;
    try { meta = await VC.init(); } catch { $('#msg').innerHTML = '<div class="alert err">Could not connect to the server. Please reload.</div>'; return; }
    if (!meta.settings.allowRegistration) {
      $('#regForm').hidden = true;
      $('#msg').innerHTML = '<div class="alert err">Online registration is currently closed. Please contact us on WhatsApp. / தற்போது ஆன்லைன் பதிவு நிறுத்தப்பட்டுள்ளது. வாட்ஸ்அப்பில் தொடர்பு கொள்ளுங்கள்.</div>';
      return;
    }
    // Labels are bilingual, so the form is not re-drawn on language change (keeps typed data).
    const form = VC.renderProfileForm($('#formFields'), null);
    $('#tick').innerHTML = VC.icon('check');

    $('#regForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      const bad = Array.from(f.querySelectorAll('[required]')).find((el) => (el.type === 'checkbox' ? !el.checked : !el.value.trim()));
      if (bad) {
        $('#msg').innerHTML = '<div class="alert err">Please fill all required fields (*). / குறியிட்ட (*) அனைத்து விவரங்களையும் நிரப்பவும்.</div>';
        bad.focus(); bad.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return;
      }
      const btn = $('#submitBtn');
      btn.disabled = true; btn.textContent = 'Uploading… / பதிவேற்றுகிறது…';
      try {
        const fd = await form.getFormData(f);
        const r = await VC.api('/api/register', { method: 'POST', body: fd });
        f.hidden = true; $('#msg').innerHTML = '';
        $('#newId').textContent = r.id || '';
        $('#done').hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        $('#msg').innerHTML = `<div class="alert err">${esc(err.message)}</div>`;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } finally { btn.disabled = false; btn.textContent = 'Submit profile / சமர்ப்பிக்க'; }
    });
  })();
