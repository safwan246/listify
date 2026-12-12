const mongoose = require('mongoose');

const TASK_STATUSES = ['todo', 'in-progress', 'done'];
const REPEAT_FREQUENCIES = ['daily', 'weekly', 'monthly'];
const VALID_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DATE_STRING_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const repeatSchema = new mongoose.Schema(
  {
    enabled: {
      type: Boolean,
      default: false,
    },
    frequency: {
      type: String,
      enum: REPEAT_FREQUENCIES,
      default: 'weekly',
    },
    days: {
      type: [String],
      enum: VALID_DAYS,
      default: [],
    },
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [120, 'Task title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: 'Status must be one of: todo, in-progress, done',
      },
      default: 'todo',
    },
    dueDate: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
      match: [DATE_STRING_REGEX, 'Due date must be in YYYY-MM-DD format'],
    },
    color: {
      type: String,
      default: '#FFEE93',
      match: [/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid 6-digit hex code'],
    },
    tag: {
      type: String,
      default: '',
      trim: true,
      maxlength: [40, 'Tag cannot exceed 40 characters'],
    },
    repeat: {
      type: repeatSchema,
      default: () => ({ enabled: false, frequency: 'weekly', days: [] }),
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ user: 1, status: 1, createdAt: -1 });
taskSchema.index({ user: 1, dueDate: 1, createdAt: -1 });

taskSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
module.exports.TASK_STATUSES = TASK_STATUSES;
module.exports.REPEAT_FREQUENCIES = REPEAT_FREQUENCIES;
module.exports.VALID_DAYS = VALID_DAYS;
module.exports.DATE_STRING_REGEX = DATE_STRING_REGEX;
