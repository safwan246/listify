import { CalendarDays, Search, X } from 'lucide-react';
import { TASK_STATUS_OPTIONS } from '../constants/taskOptions';
import { formatDisplayDate, getLocalDateString } from '../utils/dateUtils';

const FILTER_TABS = [{ value: 'all', label: 'All' }, ...TASK_STATUS_OPTIONS];

export default function FilterBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  activeTag,
  onClearTag,
  selectedDate,
  onClearDate,
}) {
  const todayStr = getLocalDateString();
  const hasDateChip = Boolean(selectedDate);
  const hasTagChip = Boolean(activeTag && activeTag !== 'all');

  return (
    <div className="space-y-3 mb-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#868E96] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks, notes, or tags..."
            aria-label="Search tasks"
            className="w-full h-12 sm:h-11 pl-11 pr-10 rounded-2xl sm:rounded-xl bg-[#F8F9FA] dark:bg-slate-900 border border-[#EDEAEA] dark:border-slate-800 text-sm text-[#212529] dark:text-slate-100 placeholder:text-[#868E96] focus:outline-none focus:ring-2 focus:ring-[#1877F2]/40 focus:border-[#1877F2] transition"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="w-9 h-9 rounded-full flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-[#868E96] hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1 bg-[#F8F9FA] dark:bg-slate-900 border border-[#EDEAEA] dark:border-slate-800 p-1 rounded-2xl sm:rounded-xl overflow-x-auto no-scrollbar">
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onStatusChange(tab.value)}
                className={`min-h-[38px] sm:min-h-[34px] flex-1 sm:flex-initial px-3.5 py-1.5 rounded-xl sm:rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-[#1877F2] shadow-xs'
                    : 'text-[#494849] dark:text-slate-400 hover:text-black dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Date / Tag Filter Chips */}
      {(hasDateChip || hasTagChip) && (
        <div className="flex flex-wrap items-center gap-2">
          {hasDateChip && (
            <button
              type="button"
              onClick={onClearDate}
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-xl bg-[#1877F2]/10 text-[#1877F2] text-xs font-medium hover:bg-[#1877F2]/20 transition-colors cursor-pointer"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>
                Date: {selectedDate === todayStr ? 'Today' : formatDisplayDate(selectedDate)}
              </span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {hasTagChip && (
            <button
              type="button"
              onClick={onClearTag}
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-xl bg-[#1877F2]/10 text-[#1877F2] text-xs font-medium hover:bg-[#1877F2]/20 transition-colors cursor-pointer"
            >
              <span>List: {activeTag}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
