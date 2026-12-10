const express = require('express');
const {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');
const {
  validateObjectId,
  validateCreateTask,
  validateUpdateTask,
} = require('../middleware/validate');

const router = express.Router();

router.use(authMiddleware);

router.route('/')
  .get(getTasks)
  .post(validateCreateTask, createTask);

router.route('/:id')
  .all(validateObjectId)
  .get(getTaskById)
  .patch(validateUpdateTask, updateTask)
  .delete(deleteTask);

module.exports = router;
