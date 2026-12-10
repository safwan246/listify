import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import AppShell from '../components/AppShell';
import FilterBar from '../components/FilterBar';
import TaskCard from '../components/TaskCard';
import { deleteTask, fetchTasks, updateTask } from '../api/taskApi';
import { getErrorMessage } from '../api/axios';

function getCountKey(status) {
  return status === 'in-progress' ? 'inProgress' : status;
}

function adjustStatusCounts(prevCounts, oldStatus, newStatus) {
  const next = { ...prevCounts };
  const decKey = getCountKey(oldStatus);
  const incKey = getCountKey(newStatus);
  if (decKey && typeof next[decKey] === 'number') {
    next[decKey] = Math.max(0, next[decKey] - 1);
  }
  if (incKey && typeof next[incKey] === 'number') {
    next[incKey] += 1;
  }
  return next;
}

function adjustCountsOnDelete(prevCounts, deletedTask) {
  if (!deletedTask) return prevCounts;
  const statusKey = getCountKey(deletedTask.status);
  const nextTags = { ...(prevCounts.tags || {}) };
  if (deletedTask.tag && typeof nextTags[deletedTask.tag] === 'number') {
    const updatedTagCount = nextTags[deletedTask.tag] - 1;
    if (updatedTagCount <= 0) {
      delete nextTags[deletedTask.tag];
    } else {
      nextTags[deletedTask.tag] = updatedTagCount;
    }
  }
  return {
    ...prevCounts,
    total: Math.max(0, (prevCounts.total || 0) - 1),
    ...(statusKey ? { [statusKey]: Math.max(0, (prevCounts[statusKey] || 0) - 1) } : {}),
    tags: nextTags,
  };
}

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [counts, setCounts] = useState({ total: 0, todo: 0, inProgress: 0, done: 0, tags: {} });
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const activeTag = searchParams.get('tag') || 'all';
  const [initialLoading, setInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const hasLoadedRef = useRef(false);
  const requestSeqRef = useRef(0);

  const setActiveTag = useCallback(
    (tag) => {
      if (!tag || tag === 'all') {
        setSearchParams({});
      } else {
        setSearchParams({ tag });
      }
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
  }, [debouncedSearch, statusFilter, activeTag]);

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
    setCounts((current) => adjustStatusCounts(current, task.status, nextStatus));
    toast.success(successMessage);

    try {
      const res = await updateTask(task._id, { status: nextStatus });
      if (res.task) {
        setTasks((current) =>
          current.map((item) => (item._id === task._id ? res.task : item))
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

  const headingTitle = activeTag !== 'all' ? activeTag : 'Today';
  const totalCount = counts.total || 0;
  const doneCount = counts.done || 0;
  const progressPercent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <AppShell counts={counts} activeTag={activeTag} onSelectTag={setActiveTag}>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h1 className="text-[28px] sm:text-[32px] font-bold text-[#212529] dark:text-white tracking-tight">
          {headingTitle}
        </h1>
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
                ? 'All tasks completed today — great momentum!'
                : `${doneCount} of ${totalCount} completed`}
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
            {debouncedSearch || statusFilter !== 'all' || activeTag !== 'all'
              ? 'No matching tasks found.'
              : 'You have no tasks yet.'}
          </p>
          <p className="mt-1.5 text-sm text-[#868E96]">
            {debouncedSearch || statusFilter !== 'all' || activeTag !== 'all'
              ? 'Try clearing your search or status filter.'
              : 'Click the + button below to create your first task.'}
          </p>
          {!(debouncedSearch || statusFilter !== 'all' || activeTag !== 'all') && (
            <Link
              to="/tasks/new"
              state={{ counts }}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1877F2] text-white text-sm font-medium hover:bg-[#166FE5] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Task</span>
            </Link>
          )}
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
        state={{ counts }}
        aria-label="Create new task"
        className="hidden lg:flex fixed bottom-10 right-10 w-14 h-14 rounded-full bg-[#F8F9FA] dark:bg-[#1877F2] text-black dark:text-white border border-slate-200/80 dark:border-transparent shadow-[0_8px_24px_rgba(0,0,0,0.14)] hover:bg-[#1877F2] hover:text-white hover:scale-105 transition-all items-center justify-center z-20"
      >
        <Plus className="w-6 h-6 stroke-[2.2]" />
      </Link>
    </AppShell>
  );
}
