export const TASK_COLOR_SWATCHES = [
  { hex: '#D1FAE5', label: 'Mint Green' },
  { hex: '#C084FC', label: 'Lavender' },
  { hex: '#FED7AA', label: 'Peach' },
  { hex: '#CFFAFE', label: 'Soft Cyan' },
  { hex: '#FFEE93', label: 'Soft Yellow' },
  { hex: '#4ADE80', label: 'Vibrant Green' },
  { hex: '#5EEAD4', label: 'Aqua' },
  { hex: '#D7ECFE', label: 'Sky Blue' },
  { hex: '#A5B4FC', label: 'Periwinkle' },
  { hex: '#E879F9', label: 'Magenta' },
  { hex: '#FDA4AF', label: 'Soft Rose' },
  { hex: '#FCA5A5', label: 'Coral Red' },
  { hex: '#F1F5F9', label: 'Neutral Gray' },
];

export const TASK_STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

export const STATUS_BADGE_STYLES = {
  todo: 'bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  'in-progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-200',
  done: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200',
};

export const REPEAT_FREQUENCIES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const DEFAULT_TAGS = ['Daily Routine', 'Study'];
