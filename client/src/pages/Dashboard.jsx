import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import AppShell from '../components/AppShell';
import FilterBar from '../components/FilterBar';
import TaskCard from '../components/TaskCard';
import { deleteTask, fetchTasks, updateTask } from '../api/taskApi';
import { getErrorMessage } from '../api/axios';
import {
  formatDisplayDate,
  formatHeadingDate,
  getLocalDateString,
} from '../utils/dateUtils';

function getCountKey(status) {
  return status === 'in-progress' ? 'inProgress' : status;
}

function adjustCountsOnStatus(prevCounts, task, oldStatus, newStatus) {
  const next = { ...prevCounts };
  const decKey = getCountKey(oldStatus);
  const incKey = getCountKey(newStatus);

  if (decKey && typeof next[decKey] === 'number') {
    next[decKey] = Math.max(0, next[decKey] - 1);
  }
  if (incKey && typeof next[incKey] === 'number') {
    next[incKey] += 1;
  }

  if (task?.dueDate && prevCounts.activeDates?.[task.dueDate]) {
    const entry = prevCounts.activeDates[task.dueDate];
    let doneDelta = 0;
    if (oldStatus !== 'done' && newStatus === 'done') doneDelta = 1;
    else if (oldStatus === 'done' && newStatus !== 'done') doneDelta = -1;

    next.activeDates = {
      ...prevCounts.activeDates,
      [task.dueDate]: {
        ...entry,
        done: Math.max(0, (entry.done || 0) + doneDelta),
      },
    };
  }

  return next;
}

function adjustCountsOnDelete(prevCounts, deletedTask) {
  if (!deletedTask) return prevCounts;
  const statusKey = getCountKey(deletedTask.status);
  const todayStr = getLocalDateString();
  const nextTags = { ...(prevCounts.tags || {}) };

  if (deletedTask.tag && typeof nextTags[deletedTask.tag] === 'number') {
    const updatedTagCount = nextTags[deletedTask.tag] - 1;
    if (updatedTagCount <= 0) {
      delete nextTags[deletedTask.tag];
    } else {
      nextTags[deletedTask.tag] = updatedTagCount;
    }
  }

  const nextActiveDates = { ...(prevCounts.activeDates || {}) };
  if (deletedTask.dueDate && nextActiveDates[deletedTask.dueDate]) {
    const prevEntry = nextActiveDates[deletedTask.dueDate];
    const nextTotal = prevEntry.total - 1;
    if (nextTotal <= 0) {
      delete nextActiveDates[deletedTask.dueDate];
    } else {
      nextActiveDates[deletedTask.dueDate] = {
        total: nextTotal,
        done:
          deletedTask.status === 'done'
            ? Math.max(0, prevEntry.done - 1)
            : prevEntry.done,
      };
    }
  }

  return {
    ...prevCounts,
    total: Math.max(0, (prevCounts.total || 0) - 1),
    today:
      deletedTask.dueDate === todayStr
        ? Math.max(0, (prevCounts.today || 0) - 1)
        : prevCounts.today || 0,
    ...(statusKey ? { [statusKey]: Math.max(0, (prevCounts[statusKey] || 0) - 1) } : {}),
    tags: nextTags,
    activeDates: nextActiveDates,
  };
}

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    today: 0,
    todo: 0,
    inProgress: 0,
    done: 0,
    tags: {},
    activeDates: {},
  });
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const activeTag = searchParams.get('tag') || 'all';
  const selectedDate = searchParams.get('date') || '';
  const [initialLoading, setInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const hasLoadedRef = useRef(false);
  const requestSeqRef = useRef(0);

  const setActiveTag = useCallback(
    (tag) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (!tag || tag === 'all') {
          next.delete('tag');
        } else {
          next.set('tag', tag);
        }
        return next;
      });
    },
    [setSearchParams]
  );

  const setSelectedDate = useCallback(
    (dateStr) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (!dateStr) {
          next.delete('date');
        } else {
          next.set('date', dateStr);
        }
        return next;
      });
    },
    [setSearchParams]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 150);
    return () => clearTimeout(timer);
  }, [search]);

  const loadTasks = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    if (hasLoadedRef.current) {
      setIsRefreshing(true);
    } else {
      setInitialLoading(true);
    }

    try {
      const res = await fetchTasks({
        search: debouncedSearch,
        status: statusFilter,
        tag: activeTag,
        date: selectedDate,
      });
      if (seq !== requestSeqRef.current) return;
      setTasks(res.tasks || []);
      if (res.counts) {
        setCounts(res.counts);
      }
      hasLoadedRef.current = true;
    } catch (err) {
      if (seq !== requestSeqRef.current) return;
      toast.error(getErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      if (seq === requestSeqRef.current) {
        setInitialLoading(false);
        setIsRefreshing(false);
      }
    }
  }, [debouncedSearch, statusFilter, activeTag, selectedDate]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const applyOptimisticStatus = async (task, nextStatus, successMessage) => {
    const prevTasks = tasks;
    const prevCounts = counts;

    setTasks((current) => {
      if (statusFilter !== 'all' && nextStatus !== statusFilter) {
        return current.filter((item) => item._id !== task._id);
      }
      return current.map((item) =>
        item._id === task._id ? { ...item, status: nextStatus } : item
      );
    });
    setCounts((current) => adjustCountsOnStatus(current, task, task.status, nextStatus));
    toast.success(successMessage);

    try {
      const res = await updateTask(task._id, { status: nextStatus });
      if (res.task) {
        setTasks((current) =>
          current.map((item) =>
            item._id === task._id ? { ...res.task, dueDate: res.task.dueDate || task.dueDate } : item
          )
        );
      }
    } catch (err) {
      setTasks(prevTasks);
      setCounts(prevCounts);
      toast.error(getErrorMessage(err, 'Failed to update task status.'));
    }
  };

  const handleToggleDone = (task) => {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    const message = nextStatus === 'done' ? 'Task completed!' : 'Task marked as To Do.';
    return applyOptimisticStatus(task, nextStatus, message);
  };

  const handleStatusChange = (task, nextStatus) => {
    return applyOptimisticStatus(task, nextStatus, 'Task status updated.');
  };

  const handleDelete = async (taskId) => {
    const prevTasks = tasks;
    const prevCounts = counts;
    const deletedTask = prevTasks.find((item) => item._id === taskId);

    setTasks((current) => current.filter((item) => item._id !== taskId));
    setCounts((current) => adjustCountsOnDelete(current, deletedTask));
    toast.success('Task deleted.');

    try {
      await deleteTask(taskId);
    } catch (err) {
      setTasks(prevTasks);
      setCounts(prevCounts);
      toast.error(getErrorMessage(err, 'Failed to delete task.'));
    }
  };

  const todayStr = getLocalDateString();
  const defaultNewTaskDate = selectedDate || todayStr;

  let headingTitle = 'All Tasks';
  if (selectedDate === todayStr) {
    headingTitle = 'Today';
  } else if (selectedDate) {
    headingTitle = formatHeadingDate(selectedDate);
  } else if (activeTag !== 'all') {
    headingTitle = activeTag;
  }

  const totalCount = counts.total || 0;
  const doneCount = counts.done || 0;
  const progressPercent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const hasAnyFilter = Boolean(debouncedSearch || statusFilter !== 'all' || activeTag !== 'all' || selectedDate);

  return (
    <AppShell
      counts={counts}
      activeTag={activeTag}
      onSelectTag={setActiveTag}
      selectedDate={selectedDate}
      onSelectDate={setSelectedDate}
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-[26px] sm:text-[32px] font-bold text-[#212529] dark:text-white tracking-tight">
            {headingTitle}
          </h1>
          {selectedDate === todayStr && (
            <p className="text-xs text-[#868E96] mt-0.5">{formatHeadingDate(todayStr)}</p>
          )}
        </div>
        <span className="text-xs sm:text-sm text-[#868E96]">
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} shown
        </span>
      </div>

      {/* Momentum Progress Strip */}
      {totalCount > 0 && (
        <div className="mb-5 rounded-2xl bg-[#F8F9FA] dark:bg-slate-900 border border-[#EDEAEA] dark:border-slate-800 px-4 py-3">
          <div className="flex items-center justify-between text-xs font-medium mb-2">
            <span className="text-[#343A40] dark:text-slate-200">
              {progressPercent === 100
                ? 'All tasks completed — great momentum!'
                : `${doneCount} of ${totalCount} completed overall`}
            </span>
            <span className="text-[#1877F2] tabular-nums">{progressPercent}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1877F2] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        activeTag={activeTag}
        onClearTag={() => setActiveTag('all')}
        selectedDate={selectedDate}
        onClearDate={() => setSelectedDate('')}
      />

      {initialLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-16 rounded-xl bg-slate-100 dark:bg-slate-900 animate-pulse"
            />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CED3D7] dark:border-slate-800 bg-[#F8F9FA]/60 dark:bg-slate-900/50 py-14 px-6 text-center">
          <p className="text-base font-medium text-[#343A40] dark:text-slate-200">
            {selectedDate
              ? `No tasks found for ${formatDisplayDate(selectedDate)}.`
              : hasAnyFilter
                ? 'No matching tasks found.'
                : 'You have no tasks yet.'}
          </p>
          <p className="mt-1.5 text-sm text-[#868E96]">
            {hasAnyFilter
              ? 'Clear the filter or add a new task for this date.'
              : 'Click the + button below to create your first task.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {hasAnyFilter && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                  setSearchParams({});
                }}
                className="inline-flex items-center px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-[#CED3D7] dark:border-slate-700 text-sm font-medium text-[#343A40] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Show All Tasks
              </button>
            )}
            <Link
              to="/tasks/new"
              state={{ counts, defaultDate: defaultNewTaskDate, returnDate: selectedDate }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1877F2] text-white text-sm font-medium hover:bg-[#166FE5] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>
                {selectedDate
                  ? `Add Task for ${formatDisplayDate(selectedDate)}`
                  : 'Create Task'}
              </span>
            </Link>
          </div>
        </div>
      ) : (
        <div
          className={`space-y-3 transition-opacity duration-150 ${
            isRefreshing ? 'opacity-70' : 'opacity-100'
          }`}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              counts={counts}
              selectedDate={selectedDate}
              onToggleDone={handleToggleDone}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Desktop Floating '+' Action Button (Mobile uses bottom thumb-zone bar) */}
      <Link
        to="/tasks/new"
        state={{ counts, defaultDate: defaultNewTaskDate, returnDate: selectedDate }}
        aria-label="Create new task"
        className="hidden lg:flex fixed bottom-10 right-10 w-14 h-14 rounded-full bg-[#F8F9FA] dark:bg-[#1877F2] text-black dark:text-white border border-slate-200/80 dark:border-transparent shadow-[0_8px_24px_rgba(0,0,0,0.14)] hover:bg-[#1877F2] hover:text-white hover:scale-105 transition-all items-center justify-center z-20"
      >
        <Plus className="w-6 h-6 stroke-[2.2]" />
      </Link>
    </AppShell>
  );
}
