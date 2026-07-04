const Task = require('../models/Task');
const Project = require('../models/Project');
const aiService = require('../services/aiService');

// @desc    Generate and save Acceptance Criteria and Subtasks for a task
// @route   POST /api/ai/task/:taskId/metadata
// @access  Private
const generateTaskMetadata = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.taskId);

        if (!task) {
            res.status(404);
            throw new Error('Task not found');
        }

        // Call Gemini API in parallel for speed
        const [acceptanceCriteria, generatedSubtasks] = await Promise.all([
            aiService.generateAcceptanceCriteria(task.title, task.description),
            aiService.generateSubtasks(task.title, task.description),
        ]);

        // Update Task in database
        task.aiMetadata = {
            ...task.aiMetadata,
            acceptanceCriteria,
            generatedSubtasks,
        };

        const updatedTask = await task.save();

        // Emit socket event to update clients looking at this task
        const io = req.app.get('io');
        io.to(task.projectId.toString()).emit('task_updated', updatedTask);

        res.status(200).json(updatedTask);
    } catch (error) {
        next(error);
    }
};

// @desc    Generate and save Project Status Summary
// @route   POST /api/ai/project/:projectId/summary
// @access  Private
const generateProjectSummary = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.projectId);

        if (!project) {
            res.status(404);
            throw new Error('Project not found');
        }

        // Get basic task stats to give AI context
        const tasks = await Task.find({ projectId: project._id });
        const tasksStatus = tasks.reduce((acc, task) => {
            acc[task.status] = (acc[task.status] || 0) + 1;
            return acc;
        }, {});

        const summary = await aiService.generateProjectSummary(
            project.name,
            project.description,
            tasksStatus
        );

        project.aiSummary = summary;
        await project.save();

        res.status(200).json({ summary: project.aiSummary });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    generateTaskMetadata,
    generateProjectSummary,
};