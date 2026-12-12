import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  formatDateParts,
  formatShortDate,
  getLocalDateString,
  parseDateParts,
} from '../utils/dateUtils';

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

export default function MiniCalendar({
  selectedDate = '',
  onSelectDate,
  activeDates = {},
}) {
  const todayStr = getLocalDateString();
  const todayParts = useMemo(() => parseDateParts(todayStr), [todayStr]);

  const [viewDate, setViewDate] = useState(() => {
    const initial = parseDateParts(selectedDate) || todayParts;
    return new Date(initial.year, initial.monthIndex, 1);
  });

  useEffect(() => {
    const parts = parseDateParts(selectedDate);
    if (parts) {
      setViewDate((prev) =>
        prev.getFullYear() === parts.year && prev.getMonth() === parts.monthIndex
          ? prev
          : new Date(parts.year, parts.monthIndex, 1)
      );
    }
  }, [selectedDate]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const daysGrid = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const prevMonthDate = new Date(year, month - 1, 1);
    const nextMonthDate = new Date(year, month + 1, 1);

    const cells = [];

    for (let i = startOffset - 1; i >= 0; i -= 1) {
      const day = daysInPrevMonth - i;
      const dateStr = formatDateParts(prevMonthDate.getFullYear(), prevMonthDate.getMonth(), day);
      cells.push({ day, dateStr, currentMonth: false, isToday: dateStr === todayStr });
    }

    for (let d = 1; d <= daysInMonth; d += 1) {
      const dateStr = formatDateParts(year, month, d);
      cells.push({ day: d, dateStr, currentMonth: true, isToday: dateStr === todayStr });
    }

    while (cells.length % 7 !== 0 || cells.length < 35) {
      const nextDay = cells.length - (startOffset + daysInMonth) + 1;
      const dateStr = formatDateParts(
        nextMonthDate.getFullYear(),
        nextMonthDate.getMonth(),
        nextDay
      );
      cells.push({ day: nextDay, dateStr, currentMonth: false, isToday: dateStr === todayStr });
    }

    return cells;
  }, [year, month, todayStr]);

  const handleDayClick = (cell) => {
    if (!cell.currentMonth) {
      const parts = parseDateParts(cell.dateStr);
      if (parts) {
        setViewDate(new Date(parts.year, parts.monthIndex, 1));
      }
    }
    if (onSelectDate) {
      onSelectDate(selectedDate === cell.dateStr ? '' : cell.dateStr);
    }
  };

  const handleTodayClick = () => {
    setViewDate(new Date(todayParts.year, todayParts.monthIndex, 1));
    if (onSelectDate) {
      onSelectDate(todayStr);
    }
  };

  return (
    <div className="bg-[#FDFDFD] dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
      {/* Month / Year Header + Controls */}
      <div className="flex items-center justify-between gap-1 mb-3">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="text-sm font-semibold text-black dark:text-white truncate">
            {MONTH_NAMES[month]}
          </span>
          <span className="text-[11px] text-[#868E96]">{year}</span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleTodayClick}
            className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
              selectedDate === todayStr
                ? 'bg-[#1877F2] text-white'
                : 'bg-[#F8F9FA] dark:bg-slate-800 text-[#1877F2] hover:bg-[#1877F2]/10'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            aria-label="Previous month"
            className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            aria-label="Next month"
            className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-y-1 text-center mb-1">
        {DAY_LABELS.map((label) => (
          <span key={label} className="text-[10px] font-medium text-[#868E96]">
            {label}
          </span>
        ))}
      </div>

      {/* Interactive Date Cells */}
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {daysGrid.map((cell) => {
          const isSelected = selectedDate === cell.dateStr;
          const dateMeta = activeDates?.[cell.dateStr];
          const hasTasks = Boolean(dateMeta && dateMeta.total > 0);
          const allDone = hasTasks && dateMeta.done >= dateMeta.total;

          return (
            <div key={cell.dateStr} className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => handleDayClick(cell)}
                aria-label={`Filter tasks for ${cell.dateStr}`}
                aria-pressed={isSelected}
                className={`relative w-8 h-8 rounded-full flex flex-col items-center justify-center text-[11px] font-medium transition-all cursor-pointer ${
                  isSelected
                    ? `bg-[#1877F2] text-white font-semibold shadow-xs ${
                        cell.isToday ? 'ring-2 ring-[#86EFAC]' : ''
                      }`
                    : cell.isToday
                      ? 'bg-[#86EFAC] text-slate-900 font-semibold hover:brightness-95'
                      : cell.currentMonth
                        ? 'text-[#1E1C1C]/85 dark:text-slate-200 hover:bg-[#1877F2]/10 dark:hover:bg-slate-800'
                        : 'text-[#1E1C1C]/35 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <span className="leading-none">{cell.day}</span>
                {hasTasks && (
                  <span
                    className={`mt-0.5 w-1 h-1 rounded-full ${
                      isSelected
                        ? 'bg-white'
                        : allDone
                          ? 'bg-emerald-500'
                          : 'bg-[#1877F2]'
                    }`}
                  />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Selected Date Summary Strip */}
      {selectedDate && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
          <span className="text-[#494849] dark:text-slate-300 font-medium">
            Selected: <span className="text-[#1877F2]">{formatShortDate(selectedDate)}</span>
          </span>
          <button
            type="button"
            onClick={() => onSelectDate?.('')}
            className="text-[#1877F2] hover:underline font-medium cursor-pointer"
          >
            Show all
          </button>
        </div>
      )}
    </div>
  );
}
