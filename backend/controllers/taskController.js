const Task = require('../models/Task');
const Project = require('../models/Project');

// @desc    Get all tasks for a specific project
// @route   GET /api/tasks/project/:projectId
// @access  Private
const getTasksByProject = async (req, res, next) => {
    try {
        const tasks = await Task.find({ projectId: req.params.projectId })
            .populate('assignee', 'name avatar')
            .populate('reporter', 'name')
            .sort({ order: 1, createdAt: -1 }); // Sort by manual order, then newest

        res.status(200).json(tasks);
    } catch (error) {
        next(error);
    }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
    try {
        const { title, description, projectId, assignee, status, priority, deadline } = req.body;

        const project = await Project.findById(projectId);
        if (!project) {
            res.status(404);
            throw new Error('Project not found');
        }

        const task = await Task.create({
            title,
            description,
            projectId,
            assignee,
            reporter: req.user.id,
            status: status || 'To Do',
            priority: priority || 'Medium',
            deadline,
        });

        const populatedTask = await Task.findById(task._id).populate('assignee', 'name avatar');

        // Emit socket event
        const io = req.app.get('io');
        io.to(projectId.toString()).emit('task_created', populatedTask);

        res.status(201).json(populatedTask);
    } catch (error) {
        next(error);
    }
};

// @desc    Update a task (Used for drag-and-drop on Kanban)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
    try {
        let task = await Task.findById(req.params.id);

        if (!task) {
            res.status(404);
            throw new Error('Task not found');
        }

        task = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        }).populate('assignee', 'name avatar');

        // Emit socket event for real-time Kanban updates
        const io = req.app.get('io');
        io.to(task.projectId.toString()).emit('task_updated', task);

        res.status(200).json(task);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            res.status(404);
            throw new Error('Task not found');
        }

        const projectId = task.projectId;
        const taskId = task._id;

        await task.deleteOne();

        // Emit socket event
        const io = req.app.get('io');
        io.to(projectId.toString()).emit('task_deleted', taskId);

        res.status(200).json({ id: taskId, message: 'Task deleted successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getTasksByProject,
    createTask,
    updateTask,
    deleteTask,
};