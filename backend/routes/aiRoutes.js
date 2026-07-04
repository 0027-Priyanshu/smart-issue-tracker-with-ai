const express = require('express');
const router = express.Router();
const {
    generateTaskMetadata,
    generateProjectSummary,
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/task/:taskId/metadata', generateTaskMetadata);
router.post('/project/:projectId/summary', generateProjectSummary);

module.exports = router;