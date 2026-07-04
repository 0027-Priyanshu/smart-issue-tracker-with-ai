const Project = require('../models/Project');
const Task = require('../models/Task');

// @desc    Get all projects for authenticated user
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res, next) => {
    try {
        let projects;

        if (req.user.role === 'Admin') {
            projects = await Project.find().populate('owner', 'name email').sort({ createdAt: -1 });
        } else {
            // Find projects where user is owner (Team-based visibility to be added later)
            projects = await Project.find({ owner: req.user.id })
                .populate('owner', 'name email')
                .sort({ createdAt: -1 });
        }

        res.status(200).json(projects);
    } catch (error) {
        next(error);
    }
};

// @desc    Get single project details and stats
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('owner', 'name email avatar');

        if (!project) {
            res.status(404);
            throw new Error('Project not found');
        }

        // Fetch related task statistics for the dashboard
        const tasks = await Task.find({ projectId: project._id });
        const stats = {
            totalTasks: tasks.length,
            completedTasks: tasks.filter((t) => t.status === 'Done').length,
            inProgressTasks: tasks.filter((t) => t.status === 'In Progress').length,
            todoTasks: tasks.filter((t) => t.status === 'To Do').length,
        };

        res.status(200).json({ project, stats });
    } catch (error) {
        next(error);
    }
};

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private (Admin or Project Manager)
const createProject = async (req, res, next) => {
    try {
        const { name, description, endDate } = req.body;

        const project = await Project.create({
            name,
            description,
            endDate,
            owner: req.user.id,
        });

        res.status(201).json(project);
    } catch (error) {
        next(error);
    }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private (Admin or Project Owner)
const updateProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            res.status(404);
            throw new Error('Project not found');
        }

        if (project.owner.toString() !== req.user.id && req.user.role !== 'Admin') {
            res.status(403);
            throw new Error('Not authorized to update this project');
        }

        const updatedProject = await Project.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json(updatedProject);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private (Admin or Project Owner)
const deleteProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            res.status(404);
            throw new Error('Project not found');
        }

        if (project.owner.toString() !== req.user.id && req.user.role !== 'Admin') {
            res.status(403);
            throw new Error('Not authorized to delete this project');
        }

        // Delete all tasks associated with this project
        await Task.deleteMany({ projectId: project._id });

        await project.deleteOne();

        res.status(200).json({ id: req.params.id, message: 'Project deleted successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
};