const Task = require('../models/Task');
const { TASK_STATUSES } = require('../models/Task');
const AppError = require('../utils/AppError');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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
 * Lists the authenticated user's tasks with optional search, status, and tag filters,
 * alongside aggregate counts for sidebar badges.
 */
async function getTasks(req, res, next) {
  try {
    const userId = req.user._id;
    const { search, status, tag } = req.query;

    const filter = { user: userId };

    const hasStatusFilter = typeof status === 'string' && status.trim() !== '' && status !== 'all';
    const hasTagFilter = typeof tag === 'string' && tag.trim() !== '' && tag !== 'all';
    const hasSearchFilter = typeof search === 'string' && search.trim() !== '';

    if (hasStatusFilter) {
      if (!TASK_STATUSES.includes(status)) {
        return next(new AppError(`Invalid status filter. Allowed: ${TASK_STATUSES.join(', ')}`, 400));
      }
      filter.status = status;
    }

    if (hasTagFilter) {
      filter.tag = tag.trim();
    }

    if (hasSearchFilter) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: pattern }, { description: pattern }, { tag: pattern }];
    }

    const isUnfiltered = !hasStatusFilter && !hasTagFilter && !hasSearchFilter;

    const tasks = await Task.find(filter).sort({ createdAt: -1 }).lean();
    const allUserTasks = isUnfiltered
      ? tasks
      : await Task.find({ user: userId }).select('status tag').lean();

    const tagCounts = {};
    let todo = 0;
    let inProgress = 0;
    let done = 0;

    for (const item of allUserTasks) {
      if (item.status === 'todo') todo += 1;
      else if (item.status === 'in-progress') inProgress += 1;
      else if (item.status === 'done') done += 1;

      if (item.tag) {
        tagCounts[item.tag] = (tagCounts[item.tag] || 0) + 1;
      }
    }

    res.status(200).json({
      success: true,
      tasks,
      counts: {
        total: allUserTasks.length,
        todo,
        inProgress,
        done,
        tags: tagCounts,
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
    const { title, description, status, color, tag, repeat } = req.body;

    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      status: status || 'todo',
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
    res.status(200).json({
      success: true,
      task,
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
    const { title, description, status, color, tag, repeat } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (status !== undefined) task.status = status;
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
