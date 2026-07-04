const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add a project name'],
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Please add a project description'],
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        team: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Team',
        },
        status: {
            type: String,
            enum: ['Planning', 'Active', 'On Hold', 'Completed', 'Archived'],
            default: 'Planning',
        },
        startDate: {
            type: Date,
            default: Date.now,
        },
        endDate: {
            type: Date,
        },
        aiSummary: {
            type: String,
            default: '',
        },
    },
    {
        timestamps: true,
    }
);

// Indexing for faster text searches
projectSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Project', projectSchema);