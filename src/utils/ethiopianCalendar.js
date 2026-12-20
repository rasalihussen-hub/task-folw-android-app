/**
 * Accurate Gregorian <-> Ethiopian Calendar converter using Julian Day Numbers (JDN).
 * Ethiopic Epoch JDN = 1724221 (Meskerem 1, 1 EC = August 29, 8 CE Julian).
 */

const ETHIOPIC_EPOCH = 1724221;

export const ETHIOPIAN_MONTHS_EN = [
  'Meskerem',
  'Tikimt',
  'Hidar',
  'Tahsas',
  'Tir',
  'Yekatit',
  'Megabit',
  'Miazia',
  'Ginbot',
  'Sene',
  'Hamle',
  'Nehase',
  'Pagume',
];

export const ETHIOPIAN_MONTHS_AM = [
  'መስከረም',
  'ጥቅምት',
  'ኅዳር',
  'ታኅሣሥ',
  'ጥር',
  'የካቲት',
  'መጋቢት',
  'ሚያዝያ',
  'ግንቦት',
  'ሰኔ',
  'ሐምሌ',
  'ነሐሴ',
  'ጳጉሜ',
];

export const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const WEEKDAYS_AM = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'];

export function gregorianToJDN(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

export function jdnToGregorian(jdn) {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);

  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return { year, month, day };
}

export function jdnToEthiopian(jdn) {
  const r = (jdn - ETHIOPIC_EPOCH) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  const year =
    4 * Math.floor((jdn - ETHIOPIC_EPOCH) / 1461) +
    Math.floor(r / 365) -
    Math.floor(r / 1460) +
    1;
  const month = Math.floor(n / 30) + 1;
  const day = (n % 30) + 1;
  return { year, month, day };
}

export function ethiopianToJDN(year, month, day) {
  return (
    ETHIOPIC_EPOCH +
    365 * (year - 1) +
    Math.floor(year / 4) +
    30 * (month - 1) +
    (day - 1)
  );
}

export function isEthiopianLeapYear(ethYear) {
  return ethYear % 4 === 3;
}

export function getEthiopianMonthLength(ethYear, ethMonth) {
  if (ethMonth < 13) return 30;
  return isEthiopianLeapYear(ethYear) ? 6 : 5;
}

export function gregorianISOToEthiopian(dateISO) {
  if (!dateISO) return null;
  const [y, m, d] = dateISO.split('-').map(Number);
  const jdn = gregorianToJDN(y, m, d);
  return jdnToEthiopian(jdn);
}

export function ethiopianToGregorianISO(ethYear, ethMonth, ethDay) {
  const jdn = ethiopianToJDN(ethYear, ethMonth, ethDay);
  const g = jdnToGregorian(jdn);
  return `${g.year}-${String(g.month).padStart(2, '0')}-${String(g.day).padStart(2, '0')}`;
}

export function formatEthiopianDate(dateISO, lang = 'en') {
  const eth = gregorianISOToEthiopian(dateISO);
  if (!eth) return '';
  const monthNames = lang === 'am' ? ETHIOPIAN_MONTHS_AM : ETHIOPIAN_MONTHS_EN;
  const monthName = monthNames[eth.month - 1] || '';
  return `${monthName} ${eth.day}, ${eth.year}`;
}

export function getEthiopianCalendarMonthCells(ethYear, ethMonth) {
  const firstGregISO = ethiopianToGregorianISO(ethYear, ethMonth, 1);
  const [gy, gm, gd] = firstGregISO.split('-').map(Number);
  const startWeekday = new Date(gy, gm - 1, gd).getDay();
  const totalDays = getEthiopianMonthLength(ethYear, ethMonth);

  const cells = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= totalDays; day++) {
    cells.push({
      day,
      dateISO: ethiopianToGregorianISO(ethYear, ethMonth, day),
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}
