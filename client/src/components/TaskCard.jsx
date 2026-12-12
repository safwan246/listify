import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CalendarDays, Check, Pencil, Repeat, Trash2 } from 'lucide-react';
import { STATUS_BADGE_STYLES, TASK_STATUS_OPTIONS } from '../constants/taskOptions';
import { useTheme } from '../context/ThemeContext';
import { formatShortDate } from '../utils/dateUtils';

export default function TaskCard({
  task,
  counts,
  selectedDate = '',
  onToggleDone,
  onStatusChange,
  onDelete,
}) {
  const { isDark } = useTheme();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isDone = task.status === 'done';
  const swatchColor = task.color || '#FFEE93';
  const displayDate = formatShortDate(task.dueDate);

  const handleToggle = () => {
    onToggleDone(task);
  };

  const handleStatusSelect = (e) => {
    const nextStatus = e.target.value;
    if (nextStatus === task.status) return;
    onStatusChange(task, nextStatus);
  };

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await onDelete(task._id);
    } finally {
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <article
      style={{
        backgroundColor: isDark ? undefined : `${swatchColor}99`,
        borderLeftColor: isDark ? swatchColor : undefined,
      }}
      className={`group rounded-2xl sm:rounded-xl p-4 transition-all duration-150 ${
        isDark
          ? 'bg-slate-900 border border-slate-800 border-l-4 hover:bg-slate-800/90'
          : 'border border-black/5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-sm'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-3.5">
        {/* Top / Main Row: Checkbox + Content */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* 44px touch wrapper around 24px visual checkbox */}
          <button
            type="button"
            onClick={handleToggle}
            disabled={deleting}
            aria-label={isDone ? `Mark "${task.title}" as to do` : `Mark "${task.title}" as done`}
            className="w-11 h-11 -m-2.5 flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform"
          >
            <span
              className={`w-6 h-6 rounded-[6px] border-2 flex items-center justify-center transition-colors ${
                isDone
                  ? 'bg-[#1877F2] border-[#1877F2] text-white'
                  : 'border-[#868E96] bg-white/80 dark:bg-slate-800 dark:border-slate-500'
              }`}
            >
              {isDone && <Check className="w-4 h-4 stroke-[2.5]" />}
            </span>
          </button>

          {/* Task Content */}
          <div className="flex-1 min-w-0 pt-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <BookOpen className="w-4 h-4 text-slate-700 dark:text-slate-300 shrink-0" />
              <h3
                className={`text-[15px] sm:text-base font-medium break-words leading-snug ${
                  isDone
                    ? 'line-through text-slate-500 dark:text-slate-400'
                    : 'text-black dark:text-white'
                }`}
              >
                {task.title}
              </h3>
            </div>

            {task.description && (
              <p className="mt-1.5 text-sm text-[#343A40]/90 dark:text-slate-400 break-words leading-relaxed">
                {task.description}
              </p>
            )}

            {(displayDate || task.tag || task.repeat?.enabled) && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {displayDate && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-black/5 dark:border-slate-700">
                    <CalendarDays className="w-3 h-3 text-[#1877F2]" />
                    <span>{displayDate}</span>
                  </span>
                )}
                {task.tag && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-black/5 dark:border-slate-700">
                    {task.tag}
                  </span>
                )}
                {task.repeat?.enabled && (
                  <span
                    title={`Repeats ${task.repeat.frequency}`}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/75 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  >
                    <Repeat className="w-3 h-3" />
                    <span className="capitalize">{task.repeat.frequency}</span>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Status & Actions */}
        <div className="flex items-center justify-between sm:justify-end gap-2 pt-2.5 mt-0.5 border-t border-black/5 dark:border-slate-800 sm:border-0 sm:pt-0 sm:mt-0 shrink-0">
          <select
            value={task.status}
            onChange={handleStatusSelect}
            disabled={deleting}
            aria-label={`Change status for ${task.title}`}
            className={`min-h-[38px] sm:min-h-[32px] px-3 sm:px-2.5 py-1 rounded-xl sm:rounded-lg text-xs font-medium border border-black/5 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1877F2]/40 cursor-pointer ${
              STATUS_BADGE_STYLES[task.status] || STATUS_BADGE_STYLES.todo
            }`}
          >
            {TASK_STATUS_OPTIONS.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                {opt.label}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            <Link
              to={`/tasks/${task._id}/edit`}
              state={{ preloadedTask: task, counts, returnDate: selectedDate }}
              aria-label={`Edit ${task.title}`}
              className="w-10 h-10 sm:w-8 sm:h-8 rounded-xl sm:rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-white/75 dark:hover:bg-slate-800 transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </Link>

            {confirmingDelete ? (
              <div className="flex items-center gap-1 bg-white/95 dark:bg-slate-800 px-2 py-1 rounded-xl border border-red-200 dark:border-red-900/50">
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                  className="min-h-[32px] text-xs font-semibold text-red-600 hover:text-red-700 px-2 cursor-pointer"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  disabled={deleting}
                  className="min-h-[32px] text-xs text-slate-500 hover:text-slate-700 dark:text-slate-300 px-1.5 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                aria-label={`Delete ${task.title}`}
                className="w-10 h-10 sm:w-8 sm:h-8 rounded-xl sm:rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-300 hover:text-red-600 hover:bg-white/75 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
