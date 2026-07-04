const express = require('express');
const router = express.Router();
const {
    createTeam,
    getMyTeams,
    addMember,
} = require('../controllers/teamController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/').get(getMyTeams).post(createTeam);
router.route('/:id/members').put(addMember);

module.exports = router;