import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Check, ChevronRight, Loader2, SmilePlus } from 'lucide-react';
import { toast } from 'react-toastify';
import AppShell from '../components/AppShell';
import {
  DEFAULT_TAGS,
  REPEAT_FREQUENCIES,
  TASK_COLOR_SWATCHES,
  TASK_STATUS_OPTIONS,
  WEEKDAYS,
} from '../constants/taskOptions';
import { createTask, fetchTaskById, fetchTasks, updateTask } from '../api/taskApi';
import { getLocalDateString } from '../utils/dateUtils';

export default function TaskForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const preloadedTask = isEditing ? location.state?.preloadedTask : null;
  const preloadedCounts = location.state?.counts || null;
  const defaultDate = location.state?.defaultDate || getLocalDateString();
  const returnDate = location.state?.returnDate || '';

  const [counts, setCounts] = useState(
    () => preloadedCounts || { total: 0, today: 0, todo: 0, inProgress: 0, done: 0, tags: {}, activeDates: {} }
  );
  const [loading, setLoading] = useState(Boolean(isEditing && !preloadedTask));
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState(() => preloadedTask?.title || '');
  const [description, setDescription] = useState(() => preloadedTask?.description || '');
  const [status, setStatus] = useState(() => preloadedTask?.status || 'todo');
  const [dueDate, setDueDate] = useState(() => preloadedTask?.dueDate || defaultDate);
  const [color, setColor] = useState(() => preloadedTask?.color || '#FFEE93');
  const [tag, setTag] = useState(() => preloadedTask?.tag || '');
  const [customTagInput, setCustomTagInput] = useState('');
  const [showCustomTag, setShowCustomTag] = useState(false);

  const [repeatEnabled, setRepeatEnabled] = useState(() =>
    Boolean(preloadedTask?.repeat?.enabled)
  );
  const [repeatFrequency, setRepeatFrequency] = useState(
    () => preloadedTask?.repeat?.frequency || 'weekly'
  );
  const [repeatDays, setRepeatDays] = useState(() =>
    Array.isArray(preloadedTask?.repeat?.days) ? preloadedTask.repeat.days : []
  );

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      const needCounts = !preloadedCounts;
      const needTask = isEditing && !preloadedTask;
      if (!needCounts && !needTask) {
        return;
      }

      try {
        const [listRes, taskRes] = await Promise.all([
          needCounts ? fetchTasks() : Promise.resolve(null),
          needTask ? fetchTaskById(id) : Promise.resolve(null),
        ]);

        if (active && listRes?.counts) {
          setCounts(listRes.counts);
        }
        if (active && taskRes?.task) {
          const t = taskRes.task;
          setTitle(t.title || '');
          setDescription(t.description || '');
          setStatus(t.status || 'todo');
          setDueDate(t.dueDate || defaultDate);
          setColor(t.color || '#FFEE93');
          setTag(t.tag || '');
          setRepeatEnabled(Boolean(t.repeat?.enabled));
          setRepeatFrequency(t.repeat?.frequency || 'weekly');
          setRepeatDays(Array.isArray(t.repeat?.days) ? t.repeat.days : []);
        }
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load task details.'));
        if (isEditing) {
          navigate('/', { replace: true });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadInitialData();
    return () => {
      active = false;
    };
  }, [id, isEditing, navigate, preloadedCounts, preloadedTask]);

  const toggleDay = (day) => {
    setRepeatDays((prev) =>
      prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day]
    );
  };

  const handleApplyCustomTag = () => {
    const trimmed = customTagInput.trim();
    if (!trimmed) {
      setShowCustomTag(false);
      return;
    }
    setTag(trimmed);
    setCustomTagInput('');
    setShowCustomTag(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Please enter a task title.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      status,
      dueDate: dueDate || getLocalDateString(),
      color,
      tag: tag.trim(),
      repeat: {
        enabled: repeatEnabled,
        frequency: repeatFrequency,
        days: repeatDays,
      },
    };

    setSubmitting(true);
    try {
      if (isEditing) {
        await updateTask(id, payload);
        toast.success('Task updated successfully!');
      } else {
        await createTask(payload);
        toast.success('Task created successfully!');
      }
      navigate(
        returnDate ? `/?date=${encodeURIComponent(payload.dueDate)}` : '/',
        { replace: true }
      );
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save task.'));
    } finally {
      setSubmitting(false);
    }
  };

  const availableTags = Array.from(
    new Set([...DEFAULT_TAGS, ...Object.keys(counts.tags || {}), ...(tag ? [tag] : [])])
  );

  const mobileSaveAction = (
    <button
      type="submit"
      form="task-form"
      disabled={submitting || loading}
      aria-label={isEditing ? 'Save task changes' : 'Create task'}
      className="w-14 h-14 rounded-full bg-[#1877F2] text-white shadow-[0_8px_22px_rgba(24,119,242,0.38)] active:scale-95 disabled:opacity-60 transition-transform flex items-center justify-center border-4 border-white dark:border-slate-950 cursor-pointer"
    >
      {submitting ? (
        <Loader2 className="w-6 h-6 animate-spin" />
      ) : (
        <Check className="w-6 h-6 stroke-[2.5]" />
      )}
    </button>
  );

  return (
    <AppShell
      counts={counts}
      activeTag="all"
      selectedDate={returnDate}
      onSelectTag={(selectedTag) =>
        navigate(selectedTag === 'all' ? '/' : `/?tag=${encodeURIComponent(selectedTag)}`)
      }
      onSelectDate={(selectedDate) =>
        navigate(selectedDate ? `/?date=${encodeURIComponent(selectedDate)}` : '/')
      }
      mobilePrimaryAction={mobileSaveAction}
    >
      <div className="mb-5 sm:mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            aria-label="Back to dashboard"
            className="w-11 h-11 rounded-xl bg-[#F8F9FA] dark:bg-slate-900 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-[26px] sm:text-[32px] font-bold text-[#212529] dark:text-white inline-flex items-center gap-2.5">
            <span>{isEditing ? 'Edit Task' : 'New Task'}</span>
            <SmilePlus className="w-6 h-6 sm:w-7 sm:h-7 text-[#212529] dark:text-slate-200" />
          </h1>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="h-14 rounded-lg bg-slate-100 dark:bg-slate-900 animate-pulse" />
          <div className="h-14 rounded-lg bg-slate-100 dark:bg-slate-900 animate-pulse" />
          <div className="h-64 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
        </div>
      ) : (
        <form id="task-form" onSubmit={handleSubmit} className="space-y-6">
          {/* Task Title & Description (Figma style) */}
          <div className="space-y-2.5">
            <div className="bg-[#F8F9FA] dark:bg-slate-900 rounded-lg px-4 pt-3 pb-2.5 border border-transparent focus-within:border-[#1877F2]/40">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Name your new task"
                aria-label="Task title"
                maxLength={120}
                required
                className="w-full bg-transparent text-base text-black dark:text-white placeholder:text-[#1E1C1C]/70 dark:placeholder:text-slate-400 pb-1.5 border-b border-[#CED3D7] dark:border-slate-700 focus:border-[#1877F2] focus:outline-none"
              />
            </div>

            <div className="bg-[#F8F9FA] dark:bg-slate-900 rounded-lg px-4 pt-3 pb-2.5 border border-transparent focus-within:border-[#1877F2]/40">
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your new task"
                aria-label="Task description"
                maxLength={1000}
                className="w-full bg-transparent text-base text-black dark:text-white placeholder:text-[#1E1C1C]/70 dark:placeholder:text-slate-400 pb-1.5 border-b border-[#CED3D7] dark:border-slate-700 focus:border-[#1877F2] focus:outline-none resize-none"
              />
            </div>
          </div>

          {/* Status & Task Date Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <p className="text-base font-bold text-[#1E1C1C]/80 dark:text-slate-200 mb-3">
                Status
              </p>
              <div className="grid grid-cols-3 sm:inline-flex gap-1.5 sm:gap-2 bg-[#F8F9FA] dark:bg-slate-900 p-1.5 rounded-2xl sm:rounded-xl border border-[#EDEAEA] dark:border-slate-800">
                {TASK_STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`min-h-[40px] sm:min-h-0 px-3 sm:px-4 py-1.5 rounded-xl sm:rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      status === opt.value
                        ? 'bg-[#1877F2] text-white shadow-xs'
                        : 'text-[#494849] dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-base font-bold text-[#1E1C1C]/80 dark:text-slate-200 mb-3">
                Task Date
              </p>
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:max-w-[230px]">
                  <CalendarDays className="w-4 h-4 text-[#1877F2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    aria-label="Task date"
                    required
                    className="w-full h-11 pl-10 pr-3 rounded-xl bg-[#F8F9FA] dark:bg-slate-900 border border-[#EDEAEA] dark:border-slate-800 text-sm text-[#212529] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1877F2]/40 focus:border-[#1877F2]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setDueDate(getLocalDateString())}
                  className="h-11 px-3.5 rounded-xl bg-[#F8F9FA] dark:bg-slate-900 border border-[#EDEAEA] dark:border-slate-800 text-xs font-medium text-[#1877F2] hover:bg-[#1877F2]/10 transition-colors cursor-pointer"
                >
                  Today
                </button>
              </div>
            </div>
          </div>

          {/* Card Color Swatches (Figma) */}
          <div>
            <p className="text-base sm:text-lg font-bold text-[#1E1C1C]/80 dark:text-slate-200 mb-3 sm:mb-4">
              Card Color
            </p>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              {TASK_COLOR_SWATCHES.map((swatch) => {
                const selected = color.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => setColor(swatch.hex)}
                    title={swatch.label}
                    aria-label={`Select ${swatch.label} card color`}
                    style={{ backgroundColor: swatch.hex }}
                    className={`w-11 h-11 sm:w-10 sm:h-10 rounded-full border-4 transition-transform cursor-pointer ${
                      selected
                        ? 'border-[#1877F2] scale-110 shadow-md'
                        : 'border-[#EDEAEA] dark:border-slate-700 hover:scale-105'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Repeat & Tag Settings Panel (Figma) */}
          <div className="bg-[#FDFDFD] dark:bg-slate-900 rounded-2xl border border-[#EDEAEA] dark:border-slate-800 shadow-[0_6px_24px_rgba(0,0,0,0.04)] p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Repeat Section */}
            <div>
              <h2 className="text-lg font-bold text-[#1E1C1C]/80 dark:text-slate-200 mb-3">
                Repeat
              </h2>

              <div className="flex items-center justify-between py-2.5 border-b border-[#EDEAEA] dark:border-slate-800">
                <span className="text-sm sm:text-base text-[#1E1C1C]/80 dark:text-slate-300">
                  Set a cycle for your task
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={repeatEnabled}
                  aria-label="Toggle repeat cycle"
                  onClick={() => setRepeatEnabled((prev) => !prev)}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                    repeatEnabled ? 'bg-black dark:bg-[#1877F2]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      repeatEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div
                className={`transition-opacity ${
                  repeatEnabled ? 'opacity-100' : 'opacity-45 pointer-events-none'
                }`}
              >
                {/* Segmented Frequency Selector */}
                <div className="mt-4 bg-[#EDEAEA] dark:bg-slate-800 rounded-full p-1 grid grid-cols-3 text-center">
                  {REPEAT_FREQUENCIES.map((freq) => {
                    const active = repeatFrequency === freq.value;
                    return (
                      <button
                        key={freq.value}
                        type="button"
                        onClick={() => setRepeatFrequency(freq.value)}
                        className={`py-1.5 rounded-full text-sm transition-all cursor-pointer ${
                          active
                            ? 'bg-[#F8F9FA] dark:bg-slate-950 font-medium text-[#1E1C1C] dark:text-white shadow-xs'
                            : 'text-[#1E1C1C]/80 dark:text-slate-400'
                        }`}
                      >
                        {freq.label}
                      </button>
                    );
                  })}
                </div>

                {/* Weekday Circles */}
                <div className="mt-4 py-3 border-y border-[#EDEAEA] dark:border-slate-800 grid grid-cols-7 sm:flex items-center sm:justify-between gap-1.5">
                  {WEEKDAYS.map((day) => {
                    const selected = repeatDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`h-10 sm:w-9 sm:h-9 rounded-full text-[11px] sm:text-xs flex items-center justify-center border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#1877F2] text-white border-[#1877F2] font-medium'
                            : 'bg-[#F8F9FA] dark:bg-slate-800 text-[#494849] dark:text-slate-300 border-[#EDEAEA] dark:border-slate-700 hover:border-[#1877F2]/50'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-3 flex items-center justify-between text-sm text-[#1E1C1C]/80 dark:text-slate-300">
                  <span>Repeat</span>
                  <span className="inline-flex items-center gap-1 capitalize">
                    Every {repeatFrequency === 'daily' ? 'day' : repeatFrequency.replace('ly', '')}
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>

            {/* Tag Section */}
            <div>
              <div className="bg-white dark:bg-slate-950/60 rounded-xl border border-[#EDEAEA]/80 dark:border-slate-800 p-4">
                <div className="pb-2 border-b border-[#EDEAEA] dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base text-[#1E1C1C]/80 dark:text-slate-300">
                    Set a tag for your task
                  </span>
                  {tag && (
                    <button
                      type="button"
                      onClick={() => setTag('')}
                      className="text-xs text-[#1877F2] hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {availableTags.map((item) => {
                    const active = tag === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setTag(active ? '' : item)}
                        className={`px-3.5 py-1.5 rounded-xl text-sm font-medium border-2 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1877F2] text-white border-[#1877F2]'
                            : 'bg-[#F8F9FA] dark:bg-slate-800 text-[#1E1C1C]/80 dark:text-slate-200 border-[#EDEAEA] dark:border-slate-700 hover:border-[#1877F2]/50'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setShowCustomTag((prev) => !prev)}
                    className="px-3.5 py-1.5 rounded-xl text-sm font-medium bg-[#F8F9FA] dark:bg-slate-800 text-[#1E1C1C]/80 dark:text-slate-200 border-2 border-[#EDEAEA] dark:border-slate-700 hover:border-[#1877F2]/50 transition-colors cursor-pointer"
                  >
                    Add More +
                  </button>
                </div>

                {showCustomTag && (
                  <div className="mt-4 flex items-center gap-2">
                    <input
                      type="text"
                      value={customTagInput}
                      onChange={(e) => setCustomTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyCustomTag();
                        }
                      }}
                      placeholder="Custom tag name..."
                      maxLength={40}
                      className="flex-1 h-9 px-3 rounded-lg bg-[#F8F9FA] dark:bg-slate-900 border border-[#CED3D7] dark:border-slate-700 text-sm focus:outline-none focus:border-[#1877F2]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCustomTag}
                      className="h-9 px-3.5 rounded-lg bg-[#1877F2] text-white text-xs font-medium hover:bg-[#166FE5] cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Desktop Floating Check Save Button (Mobile uses bottom thumb-zone bar) */}
      <button
        type="submit"
        form="task-form"
        disabled={submitting || loading}
        aria-label={isEditing ? 'Save task changes' : 'Create task'}
        className="hidden lg:flex fixed bottom-10 right-10 w-14 h-14 rounded-full bg-[#F8F9FA] dark:bg-[#1877F2] text-black dark:text-white border border-slate-200/80 dark:border-transparent shadow-[0_8px_24px_rgba(0,0,0,0.14)] hover:bg-[#1877F2] hover:text-white hover:scale-105 disabled:opacity-60 transition-all items-center justify-center z-20 cursor-pointer"
      >
        {submitting ? (
          <Loader2 className="w-6 h-6 animate-spin" />
        ) : (
          <Check className="w-6 h-6 stroke-[2.5]" />
        )}
      </button>
    </AppShell>
  );
}
