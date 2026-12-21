/* Thirumana Porutham (star matching) — 7 key poruthams used in Tamil marriage matching.
   Indicative only: families should confirm with their astrologer. */
window.Porutham = (() => {
  const STARS = ['Ashwini', 'Bharani', 'Karthigai', 'Rohini', 'Mirugasirisham', 'Thiruvathirai', 'Punarpoosam', 'Poosam', 'Ayilyam',
    'Magam', 'Pooram', 'Uthiram', 'Hastham', 'Chithirai', 'Swathi', 'Visakam', 'Anusham', 'Kettai', 'Moolam', 'Pooradam',
    'Uthiradam', 'Thiruvonam', 'Avittam', 'Sathayam', 'Poorattathi', 'Uthirattathi', 'Revathi'];
  const RASIS = ['Mesham', 'Rishabam', 'Mithunam', 'Kadagam', 'Simmam', 'Kanni', 'Thulam', 'Viruchigam', 'Dhanusu', 'Magaram', 'Kumbam', 'Meenam'];

  const GANA = {
    deva: ['Ashwini', 'Mirugasirisham', 'Punarpoosam', 'Poosam', 'Hastham', 'Swathi', 'Anusham', 'Thiruvonam', 'Revathi'],
    manushya: ['Bharani', 'Rohini', 'Thiruvathirai', 'Pooram', 'Uthiram', 'Pooradam', 'Uthiradam', 'Poorattathi', 'Uthirattathi'],
    rakshasa: ['Karthigai', 'Ayilyam', 'Magam', 'Chithirai', 'Visakam', 'Kettai', 'Moolam', 'Avittam', 'Sathayam'],
  };
  const RAJJU = {
    Paadham: ['Ashwini', 'Ayilyam', 'Magam', 'Kettai', 'Moolam', 'Revathi'],
    Ooru: ['Bharani', 'Poosam', 'Pooram', 'Anusham', 'Pooradam', 'Uthirattathi'],
    Naabhi: ['Karthigai', 'Punarpoosam', 'Uthiram', 'Visakam', 'Uthiradam', 'Poorattathi'],
    Kantam: ['Rohini', 'Thiruvathirai', 'Hastham', 'Swathi', 'Thiruvonam', 'Sathayam'],
    Siro: ['Mirugasirisham', 'Chithirai', 'Avittam'],
  };
  const VEDHAI = [['Ashwini', 'Kettai'], ['Bharani', 'Anusham'], ['Karthigai', 'Visakam'], ['Rohini', 'Swathi'],
    ['Thiruvathirai', 'Thiruvonam'], ['Punarpoosam', 'Uthiradam'], ['Poosam', 'Pooradam'], ['Ayilyam', 'Moolam'],
    ['Magam', 'Revathi'], ['Pooram', 'Uthirattathi'], ['Uthiram', 'Poorattathi'], ['Hastham', 'Sathayam'],
    ['Mirugasirisham', 'Chithirai'], ['Chithirai', 'Avittam'], ['Mirugasirisham', 'Avittam']];

  const groupOf = (map, star) => Object.keys(map).find((k) => map[k].includes(star));
  const count = (list, from, to) => ((list.indexOf(to) - list.indexOf(from) + list.length) % list.length) + 1;

  // girl = bride's star/rasi, boy = groom's star/rasi
  function match(girlStar, girlRasi, boyStar, boyRasi) {
    const n = count(STARS, girlStar, boyStar);
    const r = count(RASIS, girlRasi, boyRasi);
    const gg = groupOf(GANA, girlStar); const bg = groupOf(GANA, boyStar);
    const gr = groupOf(RAJJU, girlStar); const br = groupOf(RAJJU, boyStar);
    const vedhai = VEDHAI.some(([a, b]) => (a === girlStar && b === boyStar) || (a === boyStar && b === girlStar));
    const items = [
      { key: 'Dinam', ta: 'தினப் பொருத்தம்', ok: [2, 4, 6, 8, 0].includes(n % 9), note: 'Health & long life together' },
      { key: 'Ganam', ta: 'கணப் பொருத்தம்', ok: gg === bg || (gg !== 'rakshasa' && bg !== 'rakshasa'), note: `Temperament (${gg} / ${bg})` },
      { key: 'Mahendram', ta: 'மகேந்திரப் பொருத்தம்', ok: [4, 7, 10, 13, 16, 19, 22, 25].includes(n), note: 'Prosperity & children' },
      { key: 'Stree Deergham', ta: 'ஸ்திரீ தீர்க்கம்', ok: n >= 13, note: 'Well-being of the bride' },
      { key: 'Rasi', ta: 'ராசிப் பொருத்தம்', ok: r === 1 || r >= 7, note: 'Harmony of the couple' },
      { key: 'Rajju', ta: 'ரஜ்ஜுப் பொருத்தம்', ok: gr !== br, note: `Most important — ${gr} / ${br}`, must: true },
      { key: 'Vedhai', ta: 'வேதைப் பொருத்தம்', ok: !vedhai, note: 'Absence of affliction' },
    ];
    const score = items.filter((i) => i.ok).length;
    const rajjuOk = items[5].ok;
    const verdict = !rajjuOk ? 'low' : score >= 6 ? 'excellent' : score >= 4 ? 'good' : 'low';
    return { items, score, total: items.length, verdict };
  }

  function render(res, lang) {
    const ta = lang === 'ta';
    const V = { excellent: ta ? 'மிகச் சிறந்த பொருத்தம்' : 'Excellent match', good: ta ? 'நல்ல பொருத்தம்' : 'Good match', low: ta ? 'பொருத்தம் குறைவு' : 'Low match' };
    return `<div class="pm-result pm-${res.verdict}">
      <div class="pm-score"><b>${res.score}<small>/${res.total}</small></b><span>${V[res.verdict]}</span></div>
      <ul class="pm-list">${res.items.map((i) => `<li class="${i.ok ? 'ok' : 'no'}"><i>${i.ok ? '✓' : '✕'}</i><span><b>${ta ? i.ta : i.key}${i.must ? ' ★' : ''}</b><small>${i.note}</small></span></li>`).join('')}</ul>
      <p class="pm-note">${ta ? 'இது ஒரு அடிப்படை நட்சத்திரப் பொருத்தம் மட்டுமே. முழு ஜாதகப் பொருத்தத்திற்கு ஜோதிடரை அணுகவும்.' : 'Indicative star match only. Please confirm the full jathagam with your astrologer.'}</p>
    </div>`;
  }

  return { match, render, STARS, RASIS };
})();
