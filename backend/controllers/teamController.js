const Team = require('../models/Team');
const User = require('../models/User');

// @desc    Create a new team
// @route   POST /api/teams
// @access  Private
const createTeam = async (req, res, next) => {
    try {
        const { name, description, members } = req.body;

        // Make sure creator is automatically a Lead
        const teamMembers = members || [];
        teamMembers.push({ user: req.user.id, teamRole: 'Lead' });

        const team = await Team.create({
            name,
            description,
            members: teamMembers,
            createdBy: req.user.id,
        });

        // Update users to reference this team
        await User.updateMany(
            { _id: { $in: teamMembers.map((m) => m.user) } },
            { $push: { teams: team._id } }
        );

        res.status(201).json(team);
    } catch (error) {
        next(error);
    }
};

// @desc    Get user's teams
// @route   GET /api/teams
// @access  Private
const getMyTeams = async (req, res, next) => {
    try {
        const teams = await Team.find({ 'members.user': req.user.id })
            .populate('members.user', 'name email avatar')
            .populate('createdBy', 'name');

        res.status(200).json(teams);
    } catch (error) {
        next(error);
    }
};

// @desc    Add member to team
// @route   PUT /api/teams/:id/members
// @access  Private (Team Lead only)
const addMember = async (req, res, next) => {
    try {
        const { userId, teamRole } = req.body;
        const team = await Team.findById(req.params.id);

        if (!team) {
            res.status(404);
            throw new Error('Team not found');
        }

        // Verify current user is a Lead of this team
        const isLead = team.members.find(
            (m) => m.user.toString() === req.user.id && m.teamRole === 'Lead'
        );

        if (!isLead && req.user.role !== 'Admin') {
            res.status(403);
            throw new Error('Only Team Leads can add members');
        }

        // Check if user is already in team
        if (team.members.some((m) => m.user.toString() === userId)) {
            res.status(400);
            throw new Error('User already in team');
        }

        team.members.push({ user: userId, teamRole: teamRole || 'Developer' });
        await team.save();

        // Update user record
        await User.findByIdAndUpdate(userId, { $push: { teams: team._id } });

        res.status(200).json(team);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTeam,
    getMyTeams,
    addMember,
};