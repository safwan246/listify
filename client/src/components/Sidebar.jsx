import { X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import MiniCalendar from './MiniCalendar';
import { DEFAULT_TAGS } from '../constants/taskOptions';
import { getLocalDateString } from '../utils/dateUtils';

export default function Sidebar({
  open,
  onClose,
  counts = { total: 0, today: 0, tags: {}, activeDates: {} },
  activeTag = 'all',
  onSelectTag,
  selectedDate = '',
  onSelectDate,
}) {
  const todayStr = getLocalDateString();
  const dynamicTags = Object.keys(counts.tags || {});
  const allTags = Array.from(new Set([...DEFAULT_TAGS, ...dynamicTags]));

  const handleTagClick = (tag) => {
    onSelectTag?.(tag);
    onClose?.();
  };

  const handleDateSelect = (dateStr) => {
    onSelectDate?.(dateStr);
    onClose?.();
  };

  const handleAllTasksClick = () => {
    onSelectDate?.('');
    onSelectTag?.('all');
    onClose?.();
  };

  const handleTodayClick = () => {
    onSelectTag?.('all');
    onSelectDate?.(selectedDate === todayStr ? '' : todayStr);
    onClose?.();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950 border-r border-[#EDEAEA] dark:border-slate-800 px-5 py-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-5">
        <BrandLogo to="/" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <MiniCalendar
        selectedDate={selectedDate}
        onSelectDate={handleDateSelect}
        activeDates={counts.activeDates}
      />

      <hr className="my-5 border-[#EDEAEA] dark:border-slate-800" />

      {/* Tasks Section */}
      <div>
        <h2 className="text-sm font-bold text-[#343A40] dark:text-slate-300 px-3 mb-2">
          Tasks
        </h2>
        <div className="space-y-1">
          <button
            type="button"
            onClick={handleAllTasksClick}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer ${
              !selectedDate && activeTag === 'all'
                ? 'bg-[#F8F9FA] dark:bg-slate-800 font-medium text-black dark:text-white'
                : 'text-[#343A40] dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
            }`}
          >
            <span>All Tasks</span>
            <span className="text-xs font-medium text-[#868E96]">{counts.total ?? 0}</span>
          </button>

          <button
            type="button"
            onClick={handleTodayClick}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer ${
              selectedDate === todayStr && activeTag === 'all'
                ? 'bg-[#1877F2]/10 text-[#1877F2] font-medium'
                : 'text-[#343A40] dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
            }`}
          >
            <span>Today</span>
            <span className="text-xs font-medium text-[#868E96]">{counts.today ?? 0}</span>
          </button>
        </div>
      </div>

      {/* Lists / Tags Section */}
      <div className="mt-6">
        <h2 className="text-sm font-bold text-[#343A40] dark:text-slate-300 px-3 mb-2">
          Lists
        </h2>
        <div className="space-y-1">
          {allTags.map((tag) => {
            const count = counts.tags?.[tag] ?? 0;
            const isActive = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => handleTagClick(isActive ? 'all' : tag)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1877F2]/10 text-[#1877F2] font-medium'
                    : 'text-[#343A40] dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                <span className="truncate">{tag}</span>
                <span className="text-xs font-medium text-[#868E96]">{count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[290px] xl:w-[320px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[290px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
