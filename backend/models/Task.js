const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Please add a task title'],
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Please add a task description'],
        },
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Project',
            required: true,
            index: true, // Speeds up fetching tasks for a specific board
        },
        assignee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        reporter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        status: {
            type: String,
            enum: ['Backlog', 'To Do', 'In Progress', 'Review', 'Testing', 'Done'],
            default: 'To Do',
        },
        priority: {
            type: String,
            enum: ['Low', 'Medium', 'High', 'Critical'],
            default: 'Medium',
        },
        labels: [
            {
                type: String,
            },
        ],
        deadline: {
            type: Date,
        },
        aiMetadata: {
            acceptanceCriteria: [String],
            generatedSubtasks: [String],
            complexityScore: Number,
        },
        order: {
            type: Number,
            default: 0, // Used for drag-and-drop sorting in columns
        },
    },
    {
        timestamps: true,
    }
);

// Compound index to quickly load a board's columns
taskSchema.index({ projectId: 1, status: 1 });

module.exports = mongoose.model('Task', taskSchema);