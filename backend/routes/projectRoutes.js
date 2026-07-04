const express = require('express');
const router = express.Router();
const {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect);

router
    .route('/')
    .get(getProjects)
    .post(authorizeRoles('Admin', 'Project Manager'), createProject);

router
    .route('/:id')
    .get(getProjectById)
    .put(updateProject)
    .delete(authorizeRoles('Admin', 'Project Manager'), deleteProject);

module.exports = router;