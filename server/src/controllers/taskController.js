const Task = require('../models/Task');
const { TASK_STATUSES } = require('../models/Task');
const { isValidCalendarDate } = require('../middleware/validate');
const AppError = require('../utils/AppError');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseTzOffset(rawOffset) {
  const parsed = Number(rawOffset);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(-840, Math.min(840, Math.trunc(parsed)));
}

function getDateStringFromTimestamp(timestamp, tzOffsetMinutes = 0) {
  const localMs = new Date(timestamp).getTime() - tzOffsetMinutes * 60 * 1000;
  return new Date(localMs).toISOString().slice(0, 10);
}

function getUtcRangeForLocalDate(dateStr, tzOffsetMinutes = 0) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const startMs = Date.UTC(year, month - 1, day, 0, 0, 0, 0) + tzOffsetMinutes * 60 * 1000;
  return {
    start: new Date(startMs),
    end: new Date(startMs + 24 * 60 * 60 * 1000),
  };
}

async function getOwnedTaskOrFail(taskId, userId) {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found.', 404);
  }
  if (task.user.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to access this task.', 403);
  }
  return task;
}

/**
 * GET /api/tasks
 * Lists the authenticated user's tasks with optional search, status, tag, and date filters,
 * alongside aggregate counts and per-date activity markers for the sidebar calendar.
 */
async function getTasks(req, res, next) {
  try {
    const userId = req.user._id;
    const { search, status, tag, date, tzOffset } = req.query;
    const tzOffsetMinutes = parseTzOffset(tzOffset);

    const filter = { user: userId };
    const andClauses = [];

    const hasStatusFilter = typeof status === 'string' && status.trim() !== '' && status !== 'all';
    const hasTagFilter = typeof tag === 'string' && tag.trim() !== '' && tag !== 'all';
    const hasSearchFilter = typeof search === 'string' && search.trim() !== '';
    const hasDateFilter = typeof date === 'string' && date.trim() !== '';

    if (hasStatusFilter) {
      if (!TASK_STATUSES.includes(status)) {
        return next(new AppError(`Invalid status filter. Allowed: ${TASK_STATUSES.join(', ')}`, 400));
      }
      filter.status = status;
    }

    if (hasTagFilter) {
      filter.tag = tag.trim();
    }

    if (hasDateFilter) {
      const trimmedDate = date.trim();
      if (!isValidCalendarDate(trimmedDate)) {
        return next(new AppError('Invalid date filter. Use YYYY-MM-DD format.', 400));
      }
      const { start, end } = getUtcRangeForLocalDate(trimmedDate, tzOffsetMinutes);
      andClauses.push({
        $or: [
          { dueDate: trimmedDate },
          { dueDate: { $exists: false }, createdAt: { $gte: start, $lt: end } },
          { dueDate: { $in: [null, ''] }, createdAt: { $gte: start, $lt: end } },
        ],
      });
    }

    if (hasSearchFilter) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      andClauses.push({
        $or: [{ title: pattern }, { description: pattern }, { tag: pattern }],
      });
    }

    if (andClauses.length > 0) {
      filter.$and = andClauses;
    }

    const isUnfiltered = !hasStatusFilter && !hasTagFilter && !hasSearchFilter && !hasDateFilter;

    const rawTasks = await Task.find(filter).sort({ createdAt: -1 }).lean();
    const tasks = rawTasks.map((task) => ({
      ...task,
      dueDate: task.dueDate || getDateStringFromTimestamp(task.createdAt, tzOffsetMinutes),
    }));

    const allUserTasks = isUnfiltered
      ? tasks
      : await Task.find({ user: userId }).select('status tag dueDate createdAt').lean();

    const todayStr = getDateStringFromTimestamp(Date.now(), tzOffsetMinutes);
    const tagCounts = {};
    const activeDates = {};
    let todo = 0;
    let inProgress = 0;
    let done = 0;
    let todayCount = 0;

    for (const item of allUserTasks) {
      if (item.status === 'todo') todo += 1;
      else if (item.status === 'in-progress') inProgress += 1;
      else if (item.status === 'done') done += 1;

      if (item.tag) {
        tagCounts[item.tag] = (tagCounts[item.tag] || 0) + 1;
      }

      const itemDate = item.dueDate || getDateStringFromTimestamp(item.createdAt, tzOffsetMinutes);
      if (itemDate === todayStr) {
        todayCount += 1;
      }
      if (!activeDates[itemDate]) {
        activeDates[itemDate] = { total: 0, done: 0 };
      }
      activeDates[itemDate].total += 1;
      if (item.status === 'done') {
        activeDates[itemDate].done += 1;
      }
    }

    res.status(200).json({
      success: true,
      tasks,
      counts: {
        total: allUserTasks.length,
        today: todayCount,
        todo,
        inProgress,
        done,
        tags: tagCounts,
        activeDates,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/tasks
 * Creates a new task owned by the authenticated user.
 */
async function createTask(req, res, next) {
  try {
    const { title, description, status, dueDate, color, tag, repeat } = req.body;
    const tzOffsetMinutes = parseTzOffset(req.query?.tzOffset);

    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      status: status || 'todo',
      dueDate: dueDate || getDateStringFromTimestamp(Date.now(), tzOffsetMinutes),
      color: color || '#FFEE93',
      tag: typeof tag === 'string' ? tag.trim() : '',
      repeat: repeat || { enabled: false, frequency: 'weekly', days: [] },
    });

    res.status(201).json({
      success: true,
      task,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/tasks/:id
 * Fetches a single task owned by the authenticated user.
 */
async function getTaskById(req, res, next) {
  try {
    const task = await getOwnedTaskOrFail(req.params.id, req.user._id);
    const serialized = task.toJSON();
    if (!serialized.dueDate) {
      serialized.dueDate = getDateStringFromTimestamp(serialized.createdAt, 0);
    }
    res.status(200).json({
      success: true,
      task: serialized,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/tasks/:id
 * Updates allowed fields on an owned task.
 */
async function updateTask(req, res, next) {
  try {
    const task = await getOwnedTaskOrFail(req.params.id, req.user._id);
    const { title, description, status, dueDate, color, tag, repeat } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (status !== undefined) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (color !== undefined) task.color = color;
    if (tag !== undefined) task.tag = tag.trim();
    if (repeat !== undefined) {
      task.repeat = {
        enabled: repeat.enabled ?? task.repeat?.enabled ?? false,
        frequency: repeat.frequency ?? task.repeat?.frequency ?? 'weekly',
        days: repeat.days ?? task.repeat?.days ?? [],
      };
    }

    await task.save();

    res.status(200).json({
      success: true,
      task,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/tasks/:id
 * Deletes an owned task.
 */
async function deleteTask(req, res, next) {
  try {
    const task = await getOwnedTaskOrFail(req.params.id, req.user._id);
    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
};
