'use strict';
// Sample profiles so the demo looks real. Marked demo:true – remove them all
// in one click from Admin > Profiles > "Remove sample profiles".
const C = require('./constants');

const FEMALE = [
  ['Priya', '1999-03-14', 'Rohini', 'Rishabam', 'Cuddalore', 'Neyveli', 'B.E. Computer Science', 'Software Engineer'],
  ['Divya', '1998-07-22', 'Swathi', 'Thulam', 'Cuddalore', 'Chidambaram', 'M.Sc. Mathematics', 'Teacher'],
  ['Kavya', '2000-11-02', 'Hastham', 'Kanni', 'Viluppuram', 'Tindivanam', 'B.Com', 'Accountant'],
  ['Nandhini', '1997-01-30', 'Moolam', 'Dhanusu', 'Chennai', 'Tambaram', 'MBA', 'HR Executive'],
  ['Saranya', '1999-09-09', 'Anusham', 'Viruchigam', 'Thanjavur', 'Kumbakonam', 'B.Pharm', 'Pharmacist'],
  ['Deepika', '2001-05-18', 'Poosam', 'Kadagam', 'Cuddalore', 'Panruti', 'B.Sc. Nursing', 'Staff Nurse'],
  ['Abinaya', '1998-12-25', 'Thiruvonam', 'Magaram', 'Salem', 'Salem', 'B.E. ECE', 'Design Engineer'],
  ['Keerthana', '2000-02-11', 'Revathi', 'Meenam', 'Madurai', 'Madurai', 'B.A. English', 'Bank Officer'],
  ['Swetha', '1996-08-03', 'Magam', 'Simmam', 'Coimbatore', 'Pollachi', 'M.E.', 'Assistant Professor'],
  ['Janani', '1999-06-27', 'Ashwini', 'Mesham', 'Cuddalore', 'Neyveli', 'B.Sc. Computer Science', 'Government Employee'],
  ['Sowmya', '2002-04-06', 'Sathayam', 'Kumbam', 'Tiruchirappalli', 'Srirangam', 'B.C.A.', 'Web Developer'],
  ['Harini', '1997-10-15', 'Kettai', 'Viruchigam', 'Puducherry', 'Puducherry', 'MBBS', 'Doctor'],
];
const MALE = [
  ['Karthik', '1995-04-12', 'Bharani', 'Mesham', 'Cuddalore', 'Neyveli', 'B.E. Mechanical', 'Engineer, NLC India'],
  ['Arun', '1994-09-01', 'Punarpoosam', 'Mithunam', 'Chennai', 'Velachery', 'M.C.A.', 'Software Developer'],
  ['Vignesh', '1996-02-20', 'Uthiram', 'Kanni', 'Cuddalore', 'Virudhachalam', 'B.Com', 'Own Business (Textiles)'],
  ['Prakash', '1993-12-05', 'Avittam', 'Kumbam', 'Viluppuram', 'Viluppuram', 'Diploma (EEE)', 'Electrical Contractor'],
  ['Senthil', '1995-07-07', 'Chithirai', 'Thulam', 'Thanjavur', 'Thanjavur', 'B.Sc. Agriculture', 'Agriculture Officer'],
  ['Balaji', '1997-03-29', 'Rohini', 'Rishabam', 'Coimbatore', 'Coimbatore', 'B.Tech IT', 'IT Analyst'],
  ['Ramesh', '1992-11-11', 'Visakam', 'Viruchigam', 'Madurai', 'Madurai', 'M.Com', 'Bank Manager'],
  ['Gokul', '1998-01-16', 'Thiruvathirai', 'Mithunam', 'Cuddalore', 'Chidambaram', 'B.E. Civil', 'Site Engineer'],
  ['Dinesh', '1996-05-24', 'Pooradam', 'Dhanusu', 'Salem', 'Attur', 'MBA', 'Sales Manager'],
  ['Surya', '1994-08-19', 'Uthirattathi', 'Meenam', 'Abroad', 'Dubai', 'B.E. Mechanical', 'Engineer (Dubai)'],
  ['Manikandan', '1995-10-30', 'Karthigai', 'Rishabam', 'Cuddalore', 'Neyveli', 'B.Sc. Physics', 'Government Teacher'],
  ['Hari', '1997-06-13', 'Ayilyam', 'Kadagam', 'Puducherry', 'Puducherry', 'B.Pharm', 'Medical Shop Owner'],
];

const HEIGHTS_F = ["5'0\"", "5'1\"", "5'2\"", "5'3\"", "5'4\"", "5'5\""];
const HEIGHTS_M = ["5'6\"", "5'7\"", "5'8\"", "5'9\"", "5'10\"", "5'11\""];

function seed(state) {
  const now = Date.now();
  const make = (row, gender, i) => {
    const [name, dob, star, rasi, district, town, education, occupation] = row;
    state.seq += 1;
    return {
      id: (state.settings.idPrefix || 'VCV') + state.seq,
      name, gender, dob,
      birthTime: `${String(5 + (i % 12)).padStart(2, '0')}:${i % 2 ? '15' : '40'}`,
      birthPlace: town,
      maritalStatus: 'Never Married',
      height: (gender === 'Female' ? HEIGHTS_F : HEIGHTS_M)[i % 6],
      complexion: C.COMPLEXION[i % 2].en,
      star, rasi, lagnam: C.RASIS[(i * 5) % 12].en,
      kulam: '', dosham: i % 5 === 0 ? 'Chevvai Dosham' : 'No Dosham',
      education, occupation,
      workPlace: town,
      income: gender === 'Male' ? `₹${(4 + (i % 6) * 2)} Lakhs / year` : (i % 3 ? `₹${3 + (i % 4)} Lakhs / year` : ''),
      fatherName: ['Murugan', 'Selvam', 'Rajendran', 'Kannan', 'Sekar', 'Palani'][i % 6],
      fatherOccupation: ['Business', 'Retired (NLC)', 'Farmer', 'Government Service', 'Oil Merchant', 'Shop Owner'][i % 6],
      motherName: ['Lakshmi', 'Meena', 'Vasuki', 'Sumathi', 'Kala', 'Shanthi'][i % 6],
      motherOccupation: 'Homemaker',
      siblings: ['1 elder brother (married)', '1 younger sister', 'Only child', '1 elder sister (married), 1 younger brother'][i % 4],
      nativePlace: town,
      district, town,
      contactName: 'Father', phone: '', whatsapp: '',
      about: `${name} is from a respected Vaniya Chettiar family in ${town}. Simple, family-oriented and well educated.`,
      expectations: gender === 'Female'
        ? 'Looking for an educated, well-settled groom from our community with good family values.'
        : 'Looking for an educated, home-loving bride from our community.',
      photos: [], jathagam: null,
      status: 'approved', featured: i < 2, demo: true,
      createdAt: new Date(now - (i * 2 + (gender === 'Male' ? 1 : 0)) * 86400000).toISOString(),
      updatedAt: new Date(now).toISOString(),
    };
  };
  FEMALE.forEach((r, i) => state.profiles.push(make(r, 'Female', i)));
  MALE.forEach((r, i) => state.profiles.push(make(r, 'Male', i)));
}

module.exports = { seed };
