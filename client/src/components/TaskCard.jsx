import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, Pencil, Repeat, Trash2 } from 'lucide-react';
import { STATUS_BADGE_STYLES, TASK_STATUS_OPTIONS } from '../constants/taskOptions';
import { useTheme } from '../context/ThemeContext';

export default function TaskCard({ task, onToggleDone, onStatusChange, onDelete }) {
  const { isDark } = useTheme();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const isDone = task.status === 'done';
  const swatchColor = task.color || '#FFEE93';

  const handleToggle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await onToggleDone(task);
    } finally {
      setBusy(false);
    }
  };

  const handleStatusSelect = async (e) => {
    const nextStatus = e.target.value;
    if (busy || nextStatus === task.status) return;
    setBusy(true);
    try {
      await onStatusChange(task, nextStatus);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await onDelete(task._id);
    } finally {
      setBusy(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <article
      style={{
        backgroundColor: isDark ? undefined : `${swatchColor}99`,
        borderLeftColor: isDark ? swatchColor : undefined,
      }}
      className={`group rounded-xl px-4 py-3.5 transition-all duration-150 ${
        isDark
          ? 'bg-slate-900 border border-slate-800 border-l-4 hover:bg-slate-800/90'
          : 'border border-black/5 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Completion Checkbox (Figma style) */}
        <button
          type="button"
          onClick={handleToggle}
          disabled={busy}
          aria-label={isDone ? `Mark "${task.title}" as to do` : `Mark "${task.title}" as done`}
          className={`mt-0.5 w-6 h-6 rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            isDone
              ? 'bg-[#1877F2] border-[#1877F2] text-white'
              : 'border-[#868E96] bg-white/70 dark:bg-slate-800 dark:border-slate-500 hover:border-[#1877F2]'
          }`}
        >
          {isDone && <Check className="w-4 h-4 stroke-[2.5]" />}
        </button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-700 dark:text-slate-300 shrink-0" />
            <h3
              className={`text-base font-medium break-words ${
                isDone
                  ? 'line-through text-slate-500 dark:text-slate-400'
                  : 'text-black dark:text-white'
              }`}
            >
              {task.title}
            </h3>
            {task.tag && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-white/75 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-black/5 dark:border-slate-700">
                {task.tag}
              </span>
            )}
            {task.repeat?.enabled && (
              <span
                title={`Repeats ${task.repeat.frequency}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-white/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <Repeat className="w-3 h-3" />
                <span className="capitalize">{task.repeat.frequency}</span>
              </span>
            )}
          </div>

          {task.description && (
            <p className="mt-1 text-sm text-[#343A40] dark:text-slate-400 break-words leading-relaxed">
              {task.description}
            </p>
          )}
        </div>

        {/* Status & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <select
            value={task.status}
            onChange={handleStatusSelect}
            disabled={busy}
            aria-label={`Change status for ${task.title}`}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border border-black/5 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1877F2]/40 cursor-pointer ${
              STATUS_BADGE_STYLES[task.status] || STATUS_BADGE_STYLES.todo
            }`}
          >
            {TASK_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                {opt.label}
              </option>
            ))}
          </select>

          <Link
            to={`/tasks/${task._id}/edit`}
            aria-label={`Edit ${task.title}`}
            className="p-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800 transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </Link>

          {confirmingDelete ? (
            <div className="flex items-center gap-1 bg-white/90 dark:bg-slate-800 px-1.5 py-1 rounded-lg border border-red-200 dark:border-red-900/50">
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={busy}
                className="text-xs font-semibold text-red-600 hover:text-red-700 px-1.5 cursor-pointer"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                disabled={busy}
                className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-300 px-1 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              aria-label={`Delete ${task.title}`}
              className="p-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:text-red-600 hover:bg-white/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
