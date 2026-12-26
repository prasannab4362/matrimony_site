/* Shared helpers: language (English / தமிழ்), API, icons, profile form builder */
window.VC = (() => {
  const I18N = {
    en: {
      browse: 'Browse', register: 'Register', contact: 'Contact', langBtn: 'தமிழ்',
      heroEyebrow: 'Vaniya Chettiar Matrimony', all: 'All', brides: 'Brides', grooms: 'Grooms',
      searchPh: 'Search by ID, name, job, town…', search: 'Search', askAi: 'Ask our AI assistant to find a match',
      filters: 'Filters', reset: 'Reset', star: 'Star (Nakshatram)', rasi: 'Rasi (Zodiac)', district: 'District',
      town: 'Town / City', townPh: 'e.g. Neyveli', age: 'Age', from: 'From', to: 'To', any: 'Any',
      ageNote: 'Age is calculated from date of birth and updates automatically every year.',
      keyword: 'Keyword', keywordPh: 'Education, job, ID…', showResults: 'Show results',
      profiles: 'profiles', profile: 'profile', sortNew: 'Newest first', sortYoung: 'Age: youngest first', sortOld: 'Age: oldest first',
      loadMore: 'Load more', noResults: 'No profiles found', noResultsHint: 'Try removing a filter or ask the AI assistant.',
      clearAll: 'Clear all', viewProfile: 'View profile', yrs: 'yrs', born: 'Born',
      howTitle: 'How it works', how1: 'Browse brides and grooms — filter by star, rasi, district and age.',
      how2: 'Open a profile to see family, education and horoscope details.',
      how3: 'Tap "Enquire on WhatsApp" — we share full details and help with horoscope matching.',
      registerFree: 'Register your profile', contactUs: 'Contact us', chatWa: 'Chat on WhatsApp', call: 'Call',
      enquire: 'Enquire on WhatsApp', share: 'Share profile', jathagam: 'View Jathagam (Horoscope)', copied: 'Link copied',
      basic: 'Basic details', horoscope: 'Horoscope', eduJob: 'Education & Job', family: 'Family', aboutMe: 'About',
      expect: 'Expectations', location: 'Location', demoNote: 'Sample profile shown for demonstration.',
      aiName: 'Varan AI Assistant', aiSub: 'Ask in Tamil or English', aiBasic: 'Smart search',
      aiHello: 'Vanakkam! 🙏 Tell me what you are looking for — for example "brides in Cuddalore aged 22 to 28" or "Rohini star grooms". You can type in Tamil too.',
      aiPh: 'Type your request…', found: 'matching profiles', showAll: 'Show all in list', aiErr: 'Sorry, something went wrong. Please try again.',
      sug1: 'Brides from Neyveli', sug2: 'Grooms aged 25 to 30', sug3: 'ரோகிணி நட்சத்திரம் மணமகள்', sug4: 'Doctor grooms in Chennai',
      maritalStatus: 'Marital status', dob: 'Date of birth', birthTime: 'Birth time', birthPlace: 'Birth place', height: 'Height',
      complexion: 'Complexion', lagnam: 'Lagnam', kulam: 'Kulam / Gothram', dosham: 'Dosham', education: 'Education',
      occupation: 'Occupation', workPlace: 'Work place', income: 'Income', father: 'Father', mother: 'Mother', siblings: 'Siblings',
      nativePlace: 'Native place', phone: 'Phone', gender: 'Gender', Male: 'Groom', Female: 'Bride', id: 'Profile ID', admin: 'Admin',
      withPhoto: 'With photo only', withJathagam: 'With Jathagam uploaded',
      tProfiles: 'Verified profiles', tStars: 'Stars & 12 Rasis', tDistricts: 'Districts covered', featuredTitle: 'Featured Brides & Grooms',
      slogan: 'Marriages are made in heaven — we help you find yours, star by star.',
      poruthamNav: 'Porutham', pmTitle: 'Free Thirumana Porutham Check', pmSub: "Select the bride's and groom's star & rasi to see the star match instantly.",
      pmBride: 'Bride', pmGroom: 'Groom', pmCheck: 'Check Porutham', pmYour: 'Check porutham with your star', pmYourStar: 'Your star', pmYourRasi: 'Your rasi',
      storiesTitle: 'Happy Couples', storyNote: 'Sample testimonials for demonstration.',
      story1: '“Our families matched our stars right here. Within three months we were married at Neyveli!”',
      story2: '“The star and district filters made it so easy. We found a perfect match from our own community.”',
      story3: '“Simple, trustworthy and personal. The WhatsApp support helped our parents a lot.”',
      verified: 'Verified', similar: 'Similar profiles', shortlist: 'Shortlist', shortlisted: 'Shortlisted', slEmpty: 'Tap ♥ on any profile to shortlist it.', slTitle: 'My shortlist',
    },
    ta: {
      browse: 'வரன்கள்', register: 'பதிவு செய்ய', contact: 'தொடர்புக்கு', langBtn: 'English',
      heroEyebrow: 'வாணிய செட்டியார் திருமண தகவல் மையம்', all: 'அனைத்தும்', brides: 'மணமகள்', grooms: 'மணமகன்',
      searchPh: 'ID, பெயர், வேலை, ஊர் மூலம் தேடுங்கள்…', search: 'தேடு', askAi: 'AI உதவியாளரிடம் வரன் தேடச் சொல்லுங்கள்',
      filters: 'வடிகட்டிகள்', reset: 'நீக்கு', star: 'நட்சத்திரம்', rasi: 'ராசி', district: 'மாவட்டம்',
      town: 'ஊர் / நகரம்', townPh: 'உதா: நெய்வேலி', age: 'வயது', from: 'முதல்', to: 'வரை', any: 'அனைத்தும்',
      ageNote: 'பிறந்த தேதியிலிருந்து வயது கணக்கிடப்படும் — ஒவ்வொரு ஆண்டும் தானாக மாறும்.',
      keyword: 'தேடல் சொல்', keywordPh: 'கல்வி, வேலை, ID…', showResults: 'முடிவுகளைக் காட்டு',
      profiles: 'வரன்கள்', profile: 'வரன்', sortNew: 'புதியவை முதலில்', sortYoung: 'வயது: குறைவு முதல்', sortOld: 'வயது: அதிகம் முதல்',
      loadMore: 'மேலும் காட்டு', noResults: 'வரன்கள் இல்லை', noResultsHint: 'ஒரு வடிகட்டியை நீக்கிப் பாருங்கள் அல்லது AI உதவியாளரிடம் கேளுங்கள்.',
      clearAll: 'அனைத்தையும் நீக்கு', viewProfile: 'விவரம் பார்க்க', yrs: 'வயது', born: 'பிறப்பு',
      howTitle: 'எப்படி பயன்படுத்துவது', how1: 'மணமகள் / மணமகன் வரன்களை நட்சத்திரம், ராசி, மாவட்டம், வயது வாரியாக தேடுங்கள்.',
      how2: 'குடும்பம், கல்வி, ஜாதக விவரங்களைப் பார்க்க வரனைத் திறக்கவும்.',
      how3: '"வாட்ஸ்அப்பில் விசாரிக்க" அழுத்துங்கள் — முழு விவரமும் ஜாதக பொருத்தமும் உதவுவோம்.',
      registerFree: 'உங்கள் வரனைப் பதிவு செய்ய', contactUs: 'தொடர்பு கொள்ள', chatWa: 'வாட்ஸ்அப்பில் பேச', call: 'அழைக்க',
      enquire: 'வாட்ஸ்அப்பில் விசாரிக்க', share: 'பகிர', jathagam: 'ஜாதகம் பார்க்க', copied: 'இணைப்பு நகலெடுக்கப்பட்டது',
      basic: 'அடிப்படை விவரங்கள்', horoscope: 'ஜாதக விவரங்கள்', eduJob: 'கல்வி & வேலை', family: 'குடும்பம்', aboutMe: 'பற்றி',
      expect: 'எதிர்பார்ப்பு', location: 'இருப்பிடம்', demoNote: 'இது மாதிரி (டெமோ) வரன் விவரம்.',
      aiName: 'வரன் AI உதவியாளர்', aiSub: 'தமிழ் அல்லது ஆங்கிலத்தில் கேளுங்கள்', aiBasic: 'ஸ்மார்ட் தேடல்',
      aiHello: 'வணக்கம்! 🙏 உங்களுக்கு எப்படிப்பட்ட வரன் வேண்டும் என்று சொல்லுங்கள் — உதா: "கடலூர் மணமகள் 22 முதல் 28 வயது" அல்லது "ரோகிணி நட்சத்திரம் மணமகன்".',
      aiPh: 'உங்கள் தேவையை எழுதுங்கள்…', found: 'பொருந்தும் வரன்கள்', showAll: 'பட்டியலில் அனைத்தையும் காட்டு', aiErr: 'மன்னிக்கவும், பிழை ஏற்பட்டது. மீண்டும் முயலுங்கள்.',
      sug1: 'நெய்வேலி மணமகள்', sug2: '25 முதல் 30 வயது மணமகன்', sug3: 'Rohini star brides', sug4: 'சென்னை டாக்டர் மாப்பிள்ளை',
      maritalStatus: 'திருமண நிலை', dob: 'பிறந்த தேதி', birthTime: 'பிறந்த நேரம்', birthPlace: 'பிறந்த இடம்', height: 'உயரம்',
      complexion: 'நிறம்', lagnam: 'லக்னம்', kulam: 'குலம் / கோத்திரம்', dosham: 'தோஷம்', education: 'கல்வி',
      occupation: 'வேலை', workPlace: 'பணியிடம்', income: 'வருமானம்', father: 'தந்தை', mother: 'தாய்', siblings: 'உடன்பிறப்புகள்',
      nativePlace: 'சொந்த ஊர்', phone: 'தொலைபேசி', gender: 'பாலினம்', Male: 'மணமகன்', Female: 'மணமகள்', id: 'வரன் எண்', admin: 'நிர்வாகம்',
      withPhoto: 'புகைப்படம் உள்ளவை மட்டும்', withJathagam: 'ஜாதகம் பதிவேற்றியவை',
      tProfiles: 'சரிபார்க்கப்பட்ட வரன்கள்', tStars: 'நட்சத்திரங்கள் & 12 ராசிகள்', tDistricts: 'மாவட்டங்கள்', featuredTitle: 'சிறப்பு மணமகள் & மணமகன்',
      slogan: 'திருமணம் சொர்க்கத்தில் நிச்சயிக்கப்படுகிறது — நட்சத்திரப்படி அதைக் கண்டறிய நாங்கள் உதவுகிறோம்.',
      poruthamNav: 'பொருத்தம்', pmTitle: 'இலவச திருமணப் பொருத்தம்', pmSub: 'மணமகள், மணமகன் நட்சத்திரம் & ராசியைத் தேர்வு செய்து உடனே பொருத்தம் பாருங்கள்.',
      pmBride: 'மணமகள்', pmGroom: 'மணமகன்', pmCheck: 'பொருத்தம் பார்க்க', pmYour: 'உங்கள் நட்சத்திரத்துடன் பொருத்தம் பாருங்கள்', pmYourStar: 'உங்கள் நட்சத்திரம்', pmYourRasi: 'உங்கள் ராசி',
      storiesTitle: 'இனிய தம்பதிகள்', storyNote: 'மாதிரி கருத்துகள் (டெமோ).',
      story1: '“இங்கேயே எங்கள் நட்சத்திரப் பொருத்தம் பார்த்தோம். மூன்று மாதத்தில் நெய்வேலியில் திருமணம் நடந்தது!”',
      story2: '“நட்சத்திரம், மாவட்டம் வாரியாக தேடுவது மிக எளிது. எங்கள் சமூகத்திலேயே சரியான வரன் கிடைத்தது.”',
      story3: '“எளிமையானது, நம்பகமானது. வாட்ஸ்அப் உதவி எங்கள் பெற்றோருக்கு மிகவும் பயனுள்ளதாக இருந்தது.”',
      verified: 'சரிபார்க்கப்பட்டது', similar: 'இதே போன்ற வரன்கள்', shortlist: 'விருப்பப் பட்டியல்', shortlisted: 'சேர்க்கப்பட்டது', slEmpty: 'எந்த வரனிலும் ♥ அழுத்தி விருப்பப் பட்டியலில் சேர்க்கலாம்.', slTitle: 'என் விருப்பப் பட்டியல்',
    },
  };

  let lang = localStorage.getItem('vc_lang') || 'en';
  let meta = null;
  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function applyI18n(root = document) {
    $$('[data-i18n]', root).forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]', root).forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    document.documentElement.lang = lang;
    applySite();
  }
  function setLang(l) { lang = l; localStorage.setItem('vc_lang', l); applyI18n(); document.dispatchEvent(new CustomEvent('langchange')); }
  const getLang = () => lang;

  function applySite() {
    if (!meta) return;
    const s = meta.settings;
    const map = {
      name: s.siteName, nameTa: s.siteNameTa,
      tagline: lang === 'ta' ? s.taglineTa || s.tagline : s.tagline,
      about: lang === 'ta' ? s.aboutTextTa || s.aboutText : s.aboutText,
      phone: s.phone, address: s.address, email: s.email, contactName: s.contactName,
    };
    $$('[data-site]').forEach((el) => { el.textContent = map[el.dataset.site] || ''; });
    $$('[data-wa]').forEach((el) => { el.href = waLink(el.dataset.wa === 'hello' ? `Vanakkam, I would like to know more about ${s.siteName}.` : ''); });
    $$('[data-tel]').forEach((el) => { el.href = 'tel:' + String(s.phone || '').replace(/[^\d+]/g, ''); });
    if (!s.email) $$('[data-if-email]').forEach((el) => { el.hidden = true; });
    if (!s.allowRegistration) $$('[data-if-reg]').forEach((el) => { el.hidden = true; });
    document.title = document.title.replace(/^[^|]*\|/, `${s.siteName} |`);
  }

  async function api(url, opts = {}) {
    const r = await fetch(url, opts);
    let data = {};
    try { data = await r.json(); } catch { /* ignore */ }
    if (!r.ok) { const e = new Error(data.error || `Error ${r.status}`); e.status = r.status; throw e; }
    return data;
  }

  async function init() {
    meta = await api('/api/meta');
    applyI18n();
    const btn = $('#langBtn');
    if (btn) btn.addEventListener('click', () => setLang(lang === 'en' ? 'ta' : 'en'));
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('/sw.js').catch(() => {});
    return meta;
  }

  const waLink = (text) => `https://wa.me/${(meta && meta.settings.whatsapp) || ''}${text ? '?text=' + encodeURIComponent(text) : ''}`;

  function findItem(list, key) { return (list || []).find((x) => x.en === key); }
  function lbl(listName, key) {
    if (!key) return '';
    const it = findItem(meta && meta[listName], key);
    if (!it) return key;
    return lang === 'ta' ? it.ta : it.en;
  }
  const both = (it) => (it.ta && it.ta !== it.en ? `${it.en} · ${it.ta}` : it.en);

  function avatar(p) {
    const f = p.gender === 'Female';
    const bg = f ? '#f6dfe3' : '#e1e8f3';
    const fg = f ? '#9d2c3f' : '#2f4a78';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220"><rect width="200" height="220" fill="${bg}"/><circle cx="100" cy="88" r="40" fill="${fg}" opacity=".85"/><path d="M28 220c4-50 36-78 72-78s68 28 72 78z" fill="${fg}" opacity=".85"/>${f ? `<path d="M58 92c0-34 18-54 42-54s42 20 42 54c0 22-6 40-10 48-2-20-8-36-12-44-8 10-34 14-48 10-6 10-10 22-10 34-4-10-4-30-4-48z" fill="${fg}"/>` : ''}<text x="100" y="205" font-family="Arial" font-size="18" fill="#fff" text-anchor="middle" font-weight="700">${esc((p.name || '?').slice(0, 1).toUpperCase())}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  const photoOf = (p) => (p.photos && p.photos[0]) || avatar(p);

  const ICONS = {
    star: '<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z"/>',
    cap: '<path d="M12 3L1 9l11 6 9-4.9V17h2V9zM5 13.2v4L12 21l7-3.8v-4L12 17z"/>',
    bag: '<path d="M10 3h4a2 2 0 012 2v2h4a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V9a2 2 0 012-2h4V5a2 2 0 012-2zm0 4h4V5h-4z"/>',
    pin: '<path d="M12 2a7 7 0 00-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6.5a2.5 2.5 0 010 5z"/>',
    wa: '<path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.7-.1 1.4z"/>',
    phone: '<path d="M6.6 10.8a15.2 15.2 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/>',
    share: '<path d="M18 16a3 3 0 00-2.4 1.2l-6.7-3.4a3 3 0 000-1.6l6.7-3.4A3 3 0 1015 7l-6.7 3.4a3 3 0 100 3.2L15 17a3 3 0 103-1z"/>',
    doc: '<path d="M6 2h8l6 6v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zm7 1.5V9h5.5zM8 13h8v1.6H8zm0 3.5h8v1.6H8z"/>',
    close: '<path d="M6.4 5L12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z"/>',
    filter: '<path d="M3 5h18v2l-7 7v5l-4 2v-7L3 7z"/>',
    send: '<path d="M2 21l21-9L2 3v7l15 2-15 2z"/>',
    spark: '<path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9zM5 15l.7 1.8 1.8.7-1.8.7L5 20l-.7-1.8L2.5 17.5l1.8-.7z"/>',
    search: '<path d="M10 2a8 8 0 016.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1110 2zm0 2a6 6 0 100 12 6 6 0 000-12z"/>',
    mail: '<path d="M3 5h18a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V6a1 1 0 011-1zm9 7l8-5H4z"/>',
    check: '<path d="M9 16.2l-3.5-3.5L4 14.2l5 5 11-11-1.5-1.4z"/>',
  };
  const icon = (n, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[n] || ''}</svg>`;

  function toast(msg, ms = 2600) {
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg; el.setAttribute('role', 'status');
    document.body.appendChild(el);
    setTimeout(() => el.remove(), ms);
  }

  // Shrink photos in the browser before upload: faster on mobile data and saves server storage.
  function compressImage(file, max = 1400, quality = 0.82) {
    return new Promise((resolve) => {
      if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return resolve(file);
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((b) => {
          URL.revokeObjectURL(url);
          if (!b || b.size >= file.size) return resolve(file);
          resolve(new File([b], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }));
        }, 'image/jpeg', quality);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }

  /* ---------------- Profile form (used by Register and Admin) ---------------- */
  const FORM = [
    { sec: ['Basic details', 'அடிப்படை விவரங்கள்'], fields: [
      { k: 'name', l: ['Full name', 'பெயர்'], req: 1 },
      { k: 'gender', l: ['Bride / Groom', 'மணமகள் / மணமகன்'], type: 'select', opts: 'genders', req: 1 },
      { k: 'dob', l: ['Date of birth', 'பிறந்த தேதி'], type: 'date', req: 1, hint: ['Age updates automatically every year', 'வயது ஒவ்வொரு ஆண்டும் தானாக மாறும்'] },
      { k: 'birthTime', l: ['Birth time', 'பிறந்த நேரம்'], type: 'time' },
      { k: 'birthPlace', l: ['Birth place', 'பிறந்த இடம்'] },
      { k: 'maritalStatus', l: ['Marital status', 'திருமண நிலை'], type: 'select', opts: 'marital', noEmpty: 1 },
      { k: 'height', l: ['Height', 'உயரம்'], ph: "5'6\" or 168 cm" },
      { k: 'complexion', l: ['Complexion', 'நிறம்'], type: 'select', opts: 'complexion' },
    ] },
    { sec: ['Horoscope', 'ஜாதக விவரங்கள்'], fields: [
      { k: 'star', l: ['Star (Nakshatram)', 'நட்சத்திரம்'], type: 'select', opts: 'stars', req: 1 },
      { k: 'rasi', l: ['Rasi', 'ராசி'], type: 'select', opts: 'rasis', req: 1 },
      { k: 'lagnam', l: ['Lagnam', 'லக்னம்'], type: 'select', opts: 'rasis' },
      { k: 'dosham', l: ['Dosham', 'தோஷம்'], type: 'select', opts: 'dosham' },
      { k: 'kulam', l: ['Kulam / Gothram', 'குலம் / கோத்திரம்'] },
      { k: 'charts', type: 'charts', wide: 1 },
      { k: 'jathagam', l: ['Jathagam (horoscope) — photo or PDF', 'ஜாதகம் — புகைப்படம் அல்லது PDF'], type: 'jathagam', wide: 1, hint: ['Optional', 'விருப்பமிருந்தால் மட்டும்'] },
    ] },
    { sec: ['Education & Job', 'கல்வி & வேலை'], fields: [
      { k: 'education', l: ['Education', 'கல்வி'], ph: 'B.E., MBA, B.Sc…' },
      { k: 'occupation', l: ['Occupation', 'வேலை'] },
      { k: 'workPlace', l: ['Work place', 'பணியிடம்'] },
      { k: 'income', l: ['Income', 'வருமானம்'], ph: '₹ per month / year' },
    ] },
    { sec: ['Family', 'குடும்ப விவரங்கள்'], fields: [
      { k: 'fatherName', l: ["Father's name", 'தந்தை பெயர்'] },
      { k: 'fatherOccupation', l: ["Father's occupation", 'தந்தை வேலை'] },
      { k: 'motherName', l: ["Mother's name", 'தாய் பெயர்'] },
      { k: 'motherOccupation', l: ["Mother's occupation", 'தாய் வேலை'] },
      { k: 'siblings', l: ['Brothers / Sisters', 'சகோதர / சகோதரிகள்'], ph: '1 elder brother (married)…' },
      { k: 'nativePlace', l: ['Native place', 'சொந்த ஊர்'] },
    ] },
    { sec: ['Location', 'இருப்பிடம்'], fields: [
      { k: 'district', l: ['District', 'மாவட்டம்'], type: 'select', opts: 'districts', req: 1 },
      { k: 'town', l: ['Town / City', 'ஊர் / நகரம்'], ph: 'Neyveli' },
    ] },
    { sec: ['Contact (kept private)', 'தொடர்பு (பொதுவில் காட்டப்படாது)'], fields: [
      { k: 'contactName', l: ['Contact person', 'தொடர்பு நபர்'], ph: 'Father / Mother / Self' },
      { k: 'phone', l: ['Phone number', 'தொலைபேசி எண்'], type: 'tel', req: 1 },
      { k: 'whatsapp', l: ['WhatsApp number', 'வாட்ஸ்அப் எண்'], type: 'tel' },
    ] },
    { sec: ['About', 'சுய விவரம்'], fields: [
      { k: 'about', l: ['About the bride / groom', 'மணமகள் / மணமகன் பற்றி'], type: 'textarea', wide: 1 },
      { k: 'expectations', l: ['Partner expectations', 'எதிர்பார்ப்புகள்'], type: 'textarea', wide: 1 },
    ] },
    { sec: ['Photos (up to 3)', 'புகைப்படங்கள் (அதிகபட்சம் 3)'], fields: [
      { k: 'photos', l: ['Photos', 'புகைப்படங்கள்'], type: 'photos', wide: 1 },
    ] },
  ];

  function optionsHtml(listName, val, noEmpty) {
    const list = meta[listName] || [];
    const first = noEmpty ? '' : `<option value="">— ${lang === 'ta' ? 'தேர்வு செய்க' : 'Select'} —</option>`;
    return first + list.map((o) => `<option value="${esc(o.en)}"${o.en === val ? ' selected' : ''}>${esc(both(o))}</option>`).join('');
  }

  /* ---------------- Jathagam charts (South Indian kattam): Rasi on top, Amsam below ---------------- */
  // Fixed house positions: [row, column] in a 4x4 grid; the middle 2x2 holds the title.
  const HOUSES = { Meenam: [1, 1], Mesham: [1, 2], Rishabam: [1, 3], Mithunam: [1, 4], Kadagam: [2, 4], Simmam: [3, 4],
    Kanni: [4, 4], Thulam: [4, 3], Viruchigam: [4, 2], Dhanusu: [4, 1], Magaram: [3, 1], Kumbam: [2, 1] };
  const CHARTS = { rasi: ['Rasi', 'ராசி'], amsam: ['Amsam', 'அம்சம்'] };
  function kattam(kind, ta, box, cls = '') {
    return `<div class="jk ${cls}">${meta.rasis.map((r) => {
      const [row, col] = HOUSES[r.en];
      return `<div class="jk-h" style="grid-area:${row}/${col}"><small>${esc(ta ? r.ta : r.en)}</small>${box(r)}</div>`;
    }).join('')}<div class="jk-mid">${CHARTS[kind][ta ? 1 : 0]}</div></div>`;
  }
  // Read-only charts for the profile page. A chart with nothing filled in is not shown.
  function jathagamChart(p) {
    const ta = lang === 'ta';
    const view = (kind, placed) => kattam(kind, ta, (r) => `<span>${meta.grahas.filter((g) => placed[g.en] === r.en)
      .map((g) => `<b${g.en === 'Lagnam' ? ' class="la"' : ''} title="${esc(both(g))}">${esc(ta ? g.shortTa : g.short)}</b>`).join('')}</span>`);
    const has = (o) => o && Object.keys(o).length;
    return (has(p.planets) ? view('rasi', { ...p.planets, Lagnam: p.lagnam }) : '') + (has(p.amsam) ? view('amsam', p.amsam) : '');
  }
  const oppositeRasi = (en) => meta.rasis[(meta.rasis.findIndex((r) => r.en === en) + 6) % 12].en;

  // Editable charts: every box has 4 dropdowns (Lagnam + 9 planets). A full box grows one more,
  // because real horoscopes sometimes have 5 or more planets together.
  const SLOTS = 4;
  function chartEditor(root, p) {
    // boxes[kind][rasi] = grahas in that box, in the order they were entered
    const boxes = {};
    const fill = (kind, placed) => {
      boxes[kind] = Object.fromEntries(meta.rasis.map((r) => [r.en, meta.grahas.filter((g) => placed[g.en] === r.en).map((g) => g.en)]));
    };
    fill('rasi', { ...(p.planets || (p.rasi ? { Chandran: p.rasi } : {})), Lagnam: p.lagnam });
    fill('amsam', p.amsam || {});
    const where = (kind, g) => Object.keys(boxes[kind]).find((r) => boxes[kind][r].includes(g)) || '';
    const remove = (kind, g) => { const r = where(kind, g); if (r) boxes[kind][r] = boxes[kind][r].filter((x) => x !== g); };
    // A graha sits in only one box of a chart, so placing it again moves it.
    const place = (kind, g, rasi) => {
      if (where(kind, g) === rasi) return;
      remove(kind, g);
      if (rasi) boxes[kind][rasi].push(g);
    };
    const lagnamSel = $('#f_lagnam', root);
    const rasiSel = $('#f_rasi', root);

    const slot = (kind, r, i) => {
      const cur = boxes[kind][r.en][i] || '';
      const g = findItem(meta.grahas, cur);
      const opts = meta.grahas.map((x) => {
        const at = x.en === cur ? '' : where(kind, x.en);
        return `<option value="${x.en}"${x.en === cur ? ' selected' : ''}>${esc(`${x.shortTa} – ${x.ta} / ${x.en}`)}${at ? ` (✓ ${esc(findItem(meta.rasis, at).ta)})` : ''}</option>`;
      }).join('');
      return `<div class="jk-slot${g ? ' on' : ''}${cur === 'Lagnam' ? ' la' : ''}"><i aria-hidden="true">${g ? esc(g.shortTa) : '+'}</i>
        <select data-kind="${kind}" data-rasi="${r.en}" data-i="${i}" aria-label="${esc(`${CHARTS[kind].join(' ')}, ${both(r)}, ${i + 1}`)}"><option value="">—</option>${opts}</select></div>`;
    };
    const draw = (kind) => {
      const names = kind === 'rasi' ? meta.grahas.filter((g) => g.en !== 'Lagnam') : meta.grahas;
      $('#jk_' + kind, root).innerHTML = kattam(kind, true, (r) => {
        const n = boxes[kind][r.en].length;
        return `<div class="jk-slots">${Array.from({ length: n < SLOTS ? SLOTS : Math.min(n + 1, meta.grahas.length) }, (_, i) => slot(kind, r, i)).join('')}</div>`;
      }, 'jk-edit') + names.map((g) => `<input type="hidden" name="${kind === 'rasi' ? 'planet' : 'amsam'}_${g.en}" value="${where(kind, g.en)}">`).join('');
    };

    $('#jkForm', root).addEventListener('change', (e) => {
      const { kind, rasi, i } = e.target.dataset;
      if (!kind) return;
      const g = e.target.value;
      const old = boxes[kind][rasi][+i];
      const from = g && where(kind, g);
      const opposite = { Rahu: 'Ketu', Ketu: 'Rahu' };
      if (old) remove(kind, old);
      if (g) {
        remove(kind, g);
        boxes[kind][rasi].splice(+i, 0, g);
        if (from && from !== rasi) toast(`${findItem(meta.grahas, g).ta}: ${findItem(meta.rasis, from).ta} → ${findItem(meta.rasis, rasi).ta}`);
      }
      // Rahu and Ketu are always opposite each other, in both charts.
      if (opposite[old] && g !== opposite[old]) remove(kind, opposite[old]);
      if (opposite[g]) place(kind, opposite[g], oppositeRasi(rasi));
      // The Rasi chart and the Lagnam / Rasi fields above describe the same thing: keep them equal.
      if (kind === 'rasi') {
        lagnamSel.value = where('rasi', 'Lagnam');
        if (where('rasi', 'Chandran')) rasiSel.value = where('rasi', 'Chandran');
      }
      draw(kind);
      const at = g ? boxes[kind][rasi].indexOf(g) : +i;
      const again = $(`select[data-kind="${kind}"][data-rasi="${rasi}"][data-i="${at}"]`, root);
      if (again) again.focus({ preventScroll: true });
    });
    lagnamSel.addEventListener('change', () => { place('rasi', 'Lagnam', lagnamSel.value); draw('rasi'); });
    rasiSel.addEventListener('change', () => { place('rasi', 'Chandran', rasiSel.value); draw('rasi'); });
    draw('rasi'); draw('amsam');
  }
  const chartsHtml = () => `<div class="jk-title">Jathagam charts <span class="ta">/ ஜாதக கட்டங்கள்</span></div>
      <div class="hint">Tap + in a box and choose Lagnam (ல) or a planet. / கட்டத்தில் உள்ள + ஐ தொட்டு லக்னம் (ல) அல்லது கிரகத்தைத் தேர்வு செய்யவும்.</div>
      <div id="jkForm">${Object.entries(CHARTS).map(([k, [en, ta]]) => `<div class="jk-name">${ta} <span class="ta">/ ${en}</span></div><div id="jk_${k}"></div>`).join('')}</div>`;

  // Renders the form into `root`. Returns { getFormData() } which builds a FormData ready to send.
  function renderProfileForm(root, profile, { admin = false } = {}) {
    const p = profile || {};
    const state = { keepPhotos: [...(p.photos || [])], newPhotos: [], jathagam: null, removeJathagam: false };
    let html = '';
    for (const sec of FORM) {
      html += `<section class="form-card"><h2>${esc(sec.sec[0])} <span class="ta">${esc(sec.sec[1])}</span></h2><div class="fgrid">`;
      for (const f of sec.fields) {
        if (f.type === 'charts') { html += `<div class="wide">${chartsHtml()}</div>`; continue; }
        const id = 'f_' + f.k;
        const lab = `<label for="${id}" class="${f.req ? 'req' : ''}">${esc(f.l[0])} <span class="ta">/ ${esc(f.l[1])}</span></label>`;
        const v = p[f.k] == null ? '' : p[f.k];
        const req = f.req && !(admin && f.k === 'phone') ? ' required' : '';
        let input = '';
        if (f.type === 'select') input = `<select id="${id}" name="${f.k}"${req}>${optionsHtml(f.opts, v, f.noEmpty)}</select>`;
        else if (f.type === 'textarea') input = `<textarea id="${id}" name="${f.k}" maxlength="1500">${esc(v)}</textarea>`;
        else if (f.type === 'photos') input = `<label class="file-drop">${icon('spark')} ${lang === 'ta' ? 'புகைப்படங்களைத் தேர்வு செய்ய தொடவும்' : 'Tap to choose photos'}<input type="file" id="${id}" accept="image/jpeg,image/png,image/webp" multiple></label><div class="previews" id="photoPrev"></div>`;
        else if (f.type === 'jathagam') input = `<label class="file-drop">${icon('doc')} ${lang === 'ta' ? 'ஜாதகத்தைப் பதிவேற்ற தொடவும்' : 'Tap to upload jathagam'}<input type="file" id="${id}" accept="image/jpeg,image/png,image/webp,application/pdf"></label><div class="previews" id="jathPrev"></div>`;
        else input = `<input id="${id}" name="${f.k}" type="${f.type || 'text'}" value="${esc(v)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}${req}${f.type === 'tel' ? ' inputmode="tel" autocomplete="tel"' : ''}${f.type === 'date' ? ` max="${new Date().toISOString().slice(0, 10)}"` : ''}>`;
        const hint = f.hint ? `<div class="hint">${esc(lang === 'ta' ? f.hint[1] : f.hint[0])}</div>` : '';
        html += `<div class="${f.wide ? 'wide' : ''}">${f.type === 'photos' || f.type === 'jathagam' ? `<span style="display:block;font-weight:600;font-size:.9rem;margin-bottom:.3rem">${esc(f.l[0])} <span class="ta" style="font-weight:500;color:var(--muted)">/ ${esc(f.l[1])}</span></span>` : lab}${input}${hint}</div>`;
      }
      html += '</div></section>';
    }
    if (admin) {
      html += `<section class="form-card"><h2>Admin <span class="ta">நிர்வாகம்</span></h2><div class="fgrid">
        <div><label for="f_status">Status</label><select id="f_status" name="status">${['approved', 'pending', 'hidden', 'married'].map((s) => `<option value="${s}"${(p.status || 'approved') === s ? ' selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}</select>
          <div class="hint">Only "Approved" profiles are visible on the website.</div></div>
        <div><label>&nbsp;</label><label class="check"><input type="checkbox" name="featured" value="1"${p.featured ? ' checked' : ''}> Featured (shown first)</label></div>
        <div class="wide"><label for="f_notes">Private notes (only admin sees)</label><textarea id="f_notes" name="notes">${esc(p.notes || '')}</textarea></div>
      </div></section>`;
    }
    root.innerHTML = html;

    const photoPrev = $('#photoPrev', root);
    const jathPrev = $('#jathPrev', root);
    function drawPhotos() {
      const items = state.keepPhotos.map((u, i) => ({ src: u, kind: 'keep', i }))
        .concat(state.newPhotos.map((f, i) => ({ src: URL.createObjectURL(f), kind: 'new', i })));
      photoPrev.innerHTML = items.map((it) => `<div class="prev"><img src="${esc(it.src)}" alt=""><button type="button" data-kind="${it.kind}" data-i="${it.i}" aria-label="Remove">×</button></div>`).join('');
    }
    function drawJath() {
      const cur = state.jathagam ? { name: state.jathagam.name, type: state.jathagam.type === 'application/pdf' ? 'pdf' : 'image', src: state.jathagam.type === 'application/pdf' ? '' : URL.createObjectURL(state.jathagam) }
        : (!state.removeJathagam && p.jathagam ? { name: 'Current file', type: p.jathagam.type, src: p.jathagam.type === 'pdf' ? '' : p.jathagam.url, url: p.jathagam.url } : null);
      jathPrev.innerHTML = cur ? `<div class="prev">${cur.src ? `<img src="${esc(cur.src)}" alt="">` : `<span>${icon('doc')}<br>PDF</span>`}<button type="button" data-j="1" aria-label="Remove">×</button></div>` : '';
    }
    photoPrev.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.kind === 'keep') state.keepPhotos.splice(+b.dataset.i, 1); else state.newPhotos.splice(+b.dataset.i, 1);
      drawPhotos();
    });
    jathPrev.addEventListener('click', (e) => {
      if (!e.target.closest('button')) return;
      if (state.jathagam) state.jathagam = null; else state.removeJathagam = true;
      drawJath();
    });
    $('#f_photos', root).addEventListener('change', (e) => {
      const room = 3 - state.keepPhotos.length - state.newPhotos.length;
      const files = Array.from(e.target.files).slice(0, Math.max(0, room));
      if (e.target.files.length > files.length) toast(lang === 'ta' ? 'அதிகபட்சம் 3 புகைப்படங்கள் மட்டும்' : 'Maximum 3 photos');
      state.newPhotos.push(...files);
      e.target.value = '';
      drawPhotos();
    });
    $('#f_jathagam', root).addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 8 * 1024 * 1024 && f.type === 'application/pdf') { toast('PDF must be under 8 MB'); e.target.value = ''; return; }
      state.jathagam = f; e.target.value = '';
      drawJath();
    });
    // Rasi helper: choosing a star suggests its rasi when only one is possible
    $('#f_star', root).addEventListener('change', (e) => {
      const s = findItem(meta.stars, e.target.value);
      const r = $('#f_rasi', root);
      if (s && s.rasis.length === 1 && !r.value) { r.value = s.rasis[0]; r.dispatchEvent(new Event('change')); }
    });
    chartEditor(root, p);
    drawPhotos(); drawJath();

    return {
      async getFormData(form) {
        const fd = new FormData();
        for (const el of form.elements) {
          if (!el.name || el.type === 'file') continue;
          if (el.type === 'checkbox') { fd.append(el.name, el.checked ? '1' : '0'); continue; }
          fd.append(el.name, el.value);
        }
        fd.append('keepPhotos', JSON.stringify(state.keepPhotos));
        if (state.removeJathagam) fd.append('removeJathagam', '1');
        for (const f of state.newPhotos) fd.append('photos', await compressImage(f, 1400, 0.82));
        if (state.jathagam) fd.append('jathagam', await compressImage(state.jathagam, 2000, 0.85));
        return fd;
      },
    };
  }

  return { init, t, setLang, getLang, esc, $, $$, api, waLink, lbl, both, avatar, photoOf, icon, toast, compressImage, renderProfileForm, jathagamChart, applyI18n, get meta() { return meta; } };
})();
