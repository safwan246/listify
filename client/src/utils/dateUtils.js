const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAY_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function formatDateParts(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function getLocalDateString(date = new Date()) {
  return formatDateParts(date.getFullYear(), date.getMonth(), date.getDate());
}

export function parseDateParts(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  return { year, monthIndex: month - 1, day };
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  if (dateStr === getLocalDateString()) return 'Today';
  const parts = parseDateParts(dateStr);
  if (!parts) return dateStr;
  return `${MONTH_SHORT[parts.monthIndex]} ${parts.day}`;
}

export function formatDisplayDate(dateStr) {
  const parts = parseDateParts(dateStr);
  if (!parts) return dateStr || '';
  return `${MONTH_SHORT[parts.monthIndex]} ${parts.day}, ${parts.year}`;
}

export function formatHeadingDate(dateStr) {
  const parts = parseDateParts(dateStr);
  if (!parts) return 'All Tasks';
  const dateObj = new Date(parts.year, parts.monthIndex, parts.day);
  const weekday = WEEKDAY_LONG[dateObj.getDay()];
  return `${weekday}, ${MONTH_SHORT[parts.monthIndex]} ${parts.day}, ${parts.year}`;
}
