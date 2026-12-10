import { CalendarDays, CheckSquare, ListFilter, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function MobileBottomNav({
  counts = { total: 0 },
  activeTag = 'all',
  onSelectTag,
  onOpenSidebar,
  primaryAction,
}) {
  const location = useLocation();
  const isDashboard = location.pathname === '/';

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="max-w-md mx-auto grid grid-cols-3 items-center">
        {/* Today / All Tasks */}
        <Link
          to="/"
          onClick={() => onSelectTag?.('all')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition-colors ${
            isDashboard && activeTag === 'all'
              ? 'text-[#1877F2]'
              : 'text-[#494849] dark:text-slate-400 hover:text-black dark:hover:text-white'
          }`}
        >
          <CheckSquare className="w-5 h-5" />
          <span>Today ({counts.total ?? 0})</span>
        </Link>

        {/* Center Thumb-Zone Primary Action */}
        <div className="flex items-center justify-center -mt-4">
          {primaryAction || (
            <Link
              to="/tasks/new"
              state={{ counts }}
              aria-label="Create new task"
              className="w-14 h-14 rounded-full bg-[#1877F2] text-white shadow-[0_8px_22px_rgba(24,119,242,0.38)] active:scale-95 transition-transform flex items-center justify-center border-4 border-white dark:border-slate-950"
            >
              <Plus className="w-6 h-6 stroke-[2.5]" />
            </Link>
          )}
        </div>

        {/* Lists & Calendar Drawer */}
        <button
          type="button"
          onClick={onOpenSidebar}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
            activeTag !== 'all'
              ? 'text-[#1877F2]'
              : 'text-[#494849] dark:text-slate-400 hover:text-black dark:hover:text-white'
          }`}
        >
          {activeTag !== 'all' ? (
            <ListFilter className="w-5 h-5" />
          ) : (
            <CalendarDays className="w-5 h-5" />
          )}
          <span className="truncate max-w-[96px]">
            {activeTag !== 'all' ? activeTag : 'Lists & Dates'}
          </span>
        </button>
      </div>
    </nav>
  );
}
