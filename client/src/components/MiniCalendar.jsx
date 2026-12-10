import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export default function MiniCalendar() {
  const today = useMemo(() => new Date(), []);
  const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const daysGrid = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const cells = [];
    for (let i = startOffset - 1; i >= 0; i -= 1) {
      cells.push({ day: daysInPrevMonth - i, currentMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const isToday =
        d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
      cells.push({ day: d, currentMonth: true, isToday });
    }
    while (cells.length % 7 !== 0 || cells.length < 35) {
      const nextDay = cells.length - (startOffset + daysInMonth) + 1;
      cells.push({ day: nextDay, currentMonth: false });
    }
    return cells;
  }, [year, month, today]);

  return (
    <div className="bg-[#FDFDFD] dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[10px] p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-medium text-black dark:text-white">
            {MONTH_NAMES[month]}
          </span>
          <span className="text-[11px] text-[#868E96]">{year}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            aria-label="Previous month"
            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            aria-label="Next month"
            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-1.5 text-center">
        {DAY_LABELS.map((label) => (
          <span key={label} className="text-[10px] font-medium text-[#868E96]">
            {label}
          </span>
        ))}
        {daysGrid.map((cell, idx) => (
          <div key={`${cell.day}-${idx}`} className="flex items-center justify-center">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-medium transition-colors ${
                cell.isToday
                  ? 'bg-[#86EFAC] text-slate-900 font-semibold'
                  : cell.currentMonth
                    ? 'text-[#1E1C1C]/80 dark:text-slate-300 bg-[#F8F9FA] dark:bg-slate-800/70'
                    : 'text-[#1E1C1C]/35 dark:text-slate-600'
              }`}
            >
              {cell.day}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
