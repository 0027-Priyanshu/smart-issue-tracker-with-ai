const express = require('express');
const router = express.Router();
const {
    getTasksByProject,
    createTask,
    updateTask,
    deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/').post(createTask);
router.route('/project/:projectId').get(getTasksByProject);
router.route('/:id').put(updateTask).delete(deleteTask);

module.exports = router;