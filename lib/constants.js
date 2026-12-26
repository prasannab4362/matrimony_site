'use strict';

// 27 Nakshatras: [key (English), Tamil, rasis it falls in, extra spellings]
const STARS = [
  ['Ashwini', 'அஸ்வினி', ['Mesham'], ['aswini', 'asvini', 'ashvini', 'asuvini']],
  ['Bharani', 'பரணி', ['Mesham'], ['barani']],
  ['Karthigai', 'கார்த்திகை', ['Mesham', 'Rishabam'], ['krittika', 'kritika', 'karthikai', 'kirthigai', 'karthika']],
  ['Rohini', 'ரோகிணி', ['Rishabam'], ['rohni', 'rogini']],
  ['Mirugasirisham', 'மிருகசீரிடம்', ['Rishabam', 'Mithunam'], ['mrigashira', 'mrigasira', 'mirugasiridam', 'mrigashirsha', 'mirugaseerisham', 'mirugaseeridam']],
  ['Thiruvathirai', 'திருவாதிரை', ['Mithunam'], ['ardra', 'arudra', 'thiruvadhirai', 'tiruvathirai']],
  ['Punarpoosam', 'புனர்பூசம்', ['Mithunam', 'Kadagam'], ['punarvasu', 'punarpusam', 'punarpoosam']],
  ['Poosam', 'பூசம்', ['Kadagam'], ['pushya', 'pusam', 'pushyam']],
  ['Ayilyam', 'ஆயில்யம்', ['Kadagam'], ['ashlesha', 'aayilyam', 'ayilyam', 'aslesha']],
  ['Magam', 'மகம்', ['Simmam'], ['magha', 'makam', 'makha']],
  ['Pooram', 'பூரம்', ['Simmam'], ['purva phalguni', 'puram']],
  ['Uthiram', 'உத்திரம்', ['Simmam', 'Kanni'], ['uttara phalguni', 'uthram', 'utharam']],
  ['Hastham', 'அஸ்தம்', ['Kanni'], ['hasta', 'astham', 'hastam']],
  ['Chithirai', 'சித்திரை', ['Kanni', 'Thulam'], ['chitra', 'chithra', 'chitrai']],
  ['Swathi', 'சுவாதி', ['Thulam'], ['swati', 'suvathi', 'swaathi']],
  ['Visakam', 'விசாகம்', ['Thulam', 'Viruchigam'], ['vishakha', 'visakha', 'visagam', 'vishakam']],
  ['Anusham', 'அனுஷம்', ['Viruchigam'], ['anuradha', 'anusam']],
  ['Kettai', 'கேட்டை', ['Viruchigam'], ['jyeshtha', 'jyeshta', 'ketai']],
  ['Moolam', 'மூலம்', ['Dhanusu'], ['mula', 'moola']],
  ['Pooradam', 'பூராடம்', ['Dhanusu'], ['purva ashadha', 'puradam']],
  ['Uthiradam', 'உத்திராடம்', ['Dhanusu', 'Magaram'], ['uttara ashadha', 'uthradam']],
  ['Thiruvonam', 'திருவோணம்', ['Magaram'], ['shravana', 'sravana', 'tiruvonam']],
  ['Avittam', 'அவிட்டம்', ['Magaram', 'Kumbam'], ['dhanishta', 'dhanishtha', 'avitam']],
  ['Sathayam', 'சதயம்', ['Kumbam'], ['shatabhisha', 'sadhayam', 'sadayam']],
  ['Poorattathi', 'பூரட்டாதி', ['Kumbam', 'Meenam'], ['purva bhadrapada', 'poorattadhi', 'purattathi']],
  ['Uthirattathi', 'உத்திரட்டாதி', ['Meenam'], ['uttara bhadrapada', 'uthrattadhi', 'uthirattadhi']],
  ['Revathi', 'ரேவதி', ['Meenam'], ['revati']],
].map(([en, ta, rasis, alias]) => ({ en, ta, rasis, alias }));

const RASIS = [
  ['Mesham', 'மேஷம்', 'Aries', ['mesha', 'mesam']],
  ['Rishabam', 'ரிஷபம்', 'Taurus', ['rishabham', 'vrishabha', 'rishaba', 'idabam']],
  ['Mithunam', 'மிதுனம்', 'Gemini', ['mithuna', 'midhunam']],
  ['Kadagam', 'கடகம்', 'Cancer', ['katakam', 'karkata', 'kataka', 'kadakam']],
  ['Simmam', 'சிம்மம்', 'Leo', ['simha', 'simham']],
  ['Kanni', 'கன்னி', 'Virgo', ['kanya', 'kanniy']],
  ['Thulam', 'துலாம்', 'Libra', ['tula', 'thula', 'thulaam']],
  ['Viruchigam', 'விருச்சிகம்', 'Scorpio', ['vrischika', 'vrichigam', 'viruchikam', 'vrishchika']],
  ['Dhanusu', 'தனுசு', 'Sagittarius', ['dhanus', 'dhanush', 'dhanur', 'thanusu']],
  ['Magaram', 'மகரம்', 'Capricorn', ['makaram', 'makara']],
  ['Kumbam', 'கும்பம்', 'Aquarius', ['kumbha', 'kumbham']],
  ['Meenam', 'மீனம்', 'Pisces', ['meena', 'minam']],
].map(([en, ta, zodiac, alias]) => ({ en, ta, zodiac, alias: [zodiac.toLowerCase(), ...alias] }));

// 9 planets (navagraham) of the jathagam charts. Each is placed in one of the 12 rasis.
const PLANETS = [
  ['Suriyan', 'சூரியன்', 'Sun', 'சூரி', 'Su'],
  ['Chandran', 'சந்திரன்', 'Moon', 'சந்', 'Mo'],
  ['Sevvai', 'செவ்வாய்', 'Mars', 'செவ்', 'Ma'],
  ['Budhan', 'புதன்', 'Mercury', 'புத', 'Me'],
  ['Guru', 'குரு', 'Jupiter', 'குரு', 'Ju'],
  ['Sukran', 'சுக்கிரன்', 'Venus', 'சுக்', 'Ve'],
  ['Sani', 'சனி', 'Saturn', 'சனி', 'Sa'],
  ['Rahu', 'ராகு', 'Rahu', 'ராகு', 'Ra'],
  ['Ketu', 'கேது', 'Ketu', 'கேது', 'Ke'],
].map(([en, ta, eng, shortTa, short]) => ({ en, ta, eng, shortTa, short }));
// Everything that can be placed in a chart box: Lagnam (ல) first, then the 9 planets.
const GRAHAS = [{ en: 'Lagnam', ta: 'லக்னம்', eng: 'Ascendant', shortTa: 'ல', short: 'La' }, ...PLANETS];

const DISTRICTS = [
  ['Ariyalur', 'அரியலூர்'], ['Chengalpattu', 'செங்கல்பட்டு'], ['Chennai', 'சென்னை'],
  ['Coimbatore', 'கோயம்புத்தூர்'], ['Cuddalore', 'கடலூர்'], ['Dharmapuri', 'தருமபுரி'],
  ['Dindigul', 'திண்டுக்கல்'], ['Erode', 'ஈரோடு'], ['Kallakurichi', 'கள்ளக்குறிச்சி'],
  ['Kanchipuram', 'காஞ்சிபுரம்'], ['Kanyakumari', 'கன்னியாகுமரி'], ['Karur', 'கரூர்'],
  ['Krishnagiri', 'கிருஷ்ணகிரி'], ['Madurai', 'மதுரை'], ['Mayiladuthurai', 'மயிலாடுதுறை'],
  ['Nagapattinam', 'நாகப்பட்டினம்'], ['Namakkal', 'நாமக்கல்'], ['Nilgiris', 'நீலகிரி'],
  ['Perambalur', 'பெரம்பலூர்'], ['Pudukkottai', 'புதுக்கோட்டை'], ['Ramanathapuram', 'இராமநாதபுரம்'],
  ['Ranipet', 'இராணிப்பேட்டை'], ['Salem', 'சேலம்'], ['Sivaganga', 'சிவகங்கை'],
  ['Tenkasi', 'தென்காசி'], ['Thanjavur', 'தஞ்சாவூர்'], ['Theni', 'தேனி'],
  ['Thoothukudi', 'தூத்துக்குடி'], ['Tiruchirappalli', 'திருச்சிராப்பள்ளி'], ['Tirunelveli', 'திருநெல்வேலி'],
  ['Tirupathur', 'திருப்பத்தூர்'], ['Tiruppur', 'திருப்பூர்'], ['Tiruvallur', 'திருவள்ளூர்'],
  ['Tiruvannamalai', 'திருவண்ணாமலை'], ['Tiruvarur', 'திருவாரூர்'], ['Vellore', 'வேலூர்'],
  ['Viluppuram', 'விழுப்புரம்'], ['Virudhunagar', 'விருதுநகர்'], ['Puducherry', 'புதுச்சேரி'],
  ['Bengaluru', 'பெங்களூரு'], ['Other State', 'வெளி மாநிலம்'], ['Abroad', 'வெளிநாடு'],
].map(([en, ta]) => ({ en, ta }));

// Popular towns / nicknames used in chat. town => filter by town, district => filter by district.
const PLACE_ALIASES = [
  { k: ['neyveli', 'நெய்வேலி'], town: 'Neyveli' },
  { k: ['chidambaram', 'சிதம்பரம்'], town: 'Chidambaram' },
  { k: ['panruti', 'பண்ருட்டி'], town: 'Panruti' },
  { k: ['virudhachalam', 'vriddhachalam', 'விருத்தாசலம்'], town: 'Virudhachalam' },
  { k: ['kumbakonam', 'கும்பகோணம்'], town: 'Kumbakonam' },
  { k: ['karaikudi', 'காரைக்குடி'], town: 'Karaikudi' },
  { k: ['hosur', 'ஓசூர்'], town: 'Hosur' },
  { k: ['pollachi', 'பொள்ளாச்சி'], town: 'Pollachi' },
  { k: ['sivakasi', 'சிவகாசி'], town: 'Sivakasi' },
  { k: ['nagercoil', 'நாகர்கோவில்'], town: 'Nagercoil' },
  { k: ['tindivanam', 'திண்டிவனம்'], town: 'Tindivanam' },
  { k: ['trichy', 'tiruchi', 'திருச்சி'], district: 'Tiruchirappalli' },
  { k: ['kovai', 'கோவை'], district: 'Coimbatore' },
  { k: ['nellai', 'நெல்லை'], district: 'Tirunelveli' },
  { k: ['tuticorin', 'thoothukudi'], district: 'Thoothukudi' },
  { k: ['pondicherry', 'pondy', 'pudhucherry', 'பாண்டிச்சேரி'], district: 'Puducherry' },
  { k: ['villupuram', 'vilupuram'], district: 'Viluppuram' },
  { k: ['bangalore', 'bengaluru', 'பெங்களூர்'], district: 'Bengaluru' },
  { k: ['kanniyakumari', 'kanyakumari'], district: 'Kanyakumari' },
  { k: ['tanjore', 'தஞ்சை'], district: 'Thanjavur' },
];

const MARITAL = [
  { en: 'Never Married', ta: 'திருமணமாகாதவர்' },
  { en: 'Divorced', ta: 'விவாகரத்து ஆனவர்' },
  { en: 'Widowed', ta: 'துணையை இழந்தவர்' },
];
const DOSHAM = [
  { en: 'No Dosham', ta: 'தோஷம் இல்லை' },
  { en: 'Chevvai Dosham', ta: 'செவ்வாய் தோஷம்' },
  { en: 'Rahu-Ketu Dosham', ta: 'ராகு-கேது தோஷம்' },
  { en: 'Other', ta: 'மற்றவை' },
];
const COMPLEXION = [
  { en: 'Fair', ta: 'சிவப்பு' },
  { en: 'Wheatish', ta: 'மாநிறம்' },
  { en: 'Dark', ta: 'கருப்பு' },
];
const GENDERS = [
  { en: 'Female', ta: 'பெண் (மணமகள்)' },
  { en: 'Male', ta: 'ஆண் (மணமகன்)' },
];
const STATUSES = ['approved', 'pending', 'hidden', 'married'];

// Free-text fields saved on a profile (max lengths)
const TEXT_FIELDS = {
  name: 80, birthTime: 10, birthPlace: 80, height: 30, kulam: 60, education: 120, occupation: 120,
  workPlace: 120, income: 60, fatherName: 80, fatherOccupation: 100, motherName: 80,
  motherOccupation: 100, siblings: 200, nativePlace: 80, town: 60, contactName: 80,
  phone: 20, whatsapp: 20, about: 1500, expectations: 1500,
};

module.exports = {
  STARS, RASIS, PLANETS, GRAHAS, DISTRICTS, PLACE_ALIASES, MARITAL, DOSHAM, COMPLEXION, GENDERS, STATUSES, TEXT_FIELDS,
};
