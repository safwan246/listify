import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import AppShell from '../components/AppShell';
import FilterBar from '../components/FilterBar';
import TaskCard from '../components/TaskCard';
import { deleteTask, fetchTasks, updateTask } from '../api/taskApi';
import { getErrorMessage } from '../api/axios';

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [counts, setCounts] = useState({ total: 0, todo: 0, inProgress: 0, done: 0, tags: {} });
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const activeTag = searchParams.get('tag') || 'all';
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 220);
    return () => clearTimeout(timer);
  }, [search]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchTasks({
        search: debouncedSearch,
        status: statusFilter,
        tag: activeTag,
      });
      setTasks(res.tasks || []);
      if (res.counts) {
        setCounts(res.counts);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, activeTag]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleToggleDone = async (task) => {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      await updateTask(task._id, { status: nextStatus });
      toast.success(nextStatus === 'done' ? 'Task completed!' : 'Task marked as To Do.');
      await loadTasks();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update task status.'));
    }
  };

  const handleStatusChange = async (task, nextStatus) => {
    try {
      await updateTask(task._id, { status: nextStatus });
      toast.success('Task status updated.');
      await loadTasks();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update task status.'));
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await deleteTask(taskId);
      toast.success('Task deleted.');
      await loadTasks();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete task.'));
    }
  };

  const headingTitle = activeTag !== 'all' ? activeTag : 'Today';

  return (
    <AppShell counts={counts} activeTag={activeTag} onSelectTag={setActiveTag}>
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h1 className="text-[30px] sm:text-[32px] font-bold text-[#212529] dark:text-white tracking-tight">
          {headingTitle}
        </h1>
        <span className="text-xs sm:text-sm text-[#868E96]">
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} shown
        </span>
      </div>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        activeTag={activeTag}
        onClearTag={() => setActiveTag('all')}
      />

      {loading ? (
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
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1877F2] text-white text-sm font-medium hover:bg-[#166FE5] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Task</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onToggleDone={handleToggleDone}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Floating '+' Action Button (Figma) */}
      <Link
        to="/tasks/new"
        aria-label="Create new task"
        className="fixed bottom-7 right-7 sm:bottom-10 sm:right-10 w-14 h-14 rounded-full bg-[#F8F9FA] dark:bg-[#1877F2] text-black dark:text-white border border-slate-200/80 dark:border-transparent shadow-[0_8px_24px_rgba(0,0,0,0.14)] hover:bg-[#1877F2] hover:text-white hover:scale-105 transition-all flex items-center justify-center z-20"
      >
        <Plus className="w-6 h-6 stroke-[2.2]" />
      </Link>
    </AppShell>
  );
}
