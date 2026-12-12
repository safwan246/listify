const mongoose = require('mongoose');
const AppError = require('../utils/AppError');
const {
  TASK_STATUSES,
  REPEAT_FREQUENCIES,
  VALID_DAYS,
  DATE_STRING_REGEX,
} = require('../models/Task');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

function isValidCalendarDate(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_STRING_REGEX.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function validateRegister(req, _res, next) {
  const { name, email, password } = req.body || {};

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60) {
    return next(new AppError('Name must be between 2 and 60 characters.', 400));
  }
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return next(new AppError('Please provide a valid email address.', 400));
  }
  if (typeof password !== 'string' || password.length < 6) {
    return next(new AppError('Password must be at least 6 characters.', 400));
  }

  next();
}

function validateLogin(req, _res, next) {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return next(new AppError('Please provide a valid email address.', 400));
  }
  if (typeof password !== 'string' || password.length === 0) {
    return next(new AppError('Password is required.', 400));
  }

  next();
}

function validateObjectId(req, _res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid task ID format.', 400));
  }
  next();
}

function validateRepeatPayload(repeat) {
  if (typeof repeat !== 'object' || repeat === null || Array.isArray(repeat)) {
    return 'Repeat configuration must be an object.';
  }
  if (repeat.enabled !== undefined && typeof repeat.enabled !== 'boolean') {
    return 'Repeat enabled flag must be a boolean.';
  }
  if (repeat.frequency !== undefined && !REPEAT_FREQUENCIES.includes(repeat.frequency)) {
    return `Repeat frequency must be one of: ${REPEAT_FREQUENCIES.join(', ')}.`;
  }
  if (repeat.days !== undefined) {
    if (!Array.isArray(repeat.days) || repeat.days.some((d) => !VALID_DAYS.includes(d))) {
      return `Repeat days must be an array of valid weekday names (${VALID_DAYS.join(', ')}).`;
    }
  }
  return null;
}

function validateTaskFields(body, isUpdate = false) {
  const { title, description, status, dueDate, color, tag, repeat } = body || {};

  if (!isUpdate || title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      return 'Task title is required.';
    }
    if (title.trim().length > 120) {
      return 'Task title cannot exceed 120 characters.';
    }
  }

  if (description !== undefined) {
    if (typeof description !== 'string' || description.length > 1000) {
      return 'Description must be a string up to 1000 characters.';
    }
  }

  if (status !== undefined && !TASK_STATUSES.includes(status)) {
    return `Status must be one of: ${TASK_STATUSES.join(', ')}.`;
  }

  if (dueDate !== undefined && !isValidCalendarDate(dueDate)) {
    return 'Due date must be a valid calendar date in YYYY-MM-DD format.';
  }

  if (color !== undefined && (typeof color !== 'string' || !HEX_COLOR_REGEX.test(color))) {
    return 'Color must be a valid 6-digit hex code (e.g., #FFEE93).';
  }

  if (tag !== undefined && (typeof tag !== 'string' || tag.trim().length > 40)) {
    return 'Tag must be a string up to 40 characters.';
  }

  if (repeat !== undefined) {
    const repeatError = validateRepeatPayload(repeat);
    if (repeatError) return repeatError;
  }

  return null;
}

function validateCreateTask(req, _res, next) {
  const err = validateTaskFields(req.body, false);
  if (err) return next(new AppError(err, 400));
  next();
}

function validateUpdateTask(req, _res, next) {
  const allowedKeys = ['title', 'description', 'status', 'dueDate', 'color', 'tag', 'repeat'];
  const providedKeys = Object.keys(req.body || {}).filter((k) => allowedKeys.includes(k));
  if (providedKeys.length === 0) {
    return next(new AppError('Provide at least one valid task field to update.', 400));
  }

  const err = validateTaskFields(req.body, true);
  if (err) return next(new AppError(err, 400));
  next();
}

module.exports = {
  isValidCalendarDate,
  validateRegister,
  validateLogin,
  validateObjectId,
  validateCreateTask,
  validateUpdateTask,
};
