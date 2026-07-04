const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add a team name'],
            trim: true,
        },
        description: {
            type: String,
            default: '',
        },
        members: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'User',
                    required: true,
                },
                teamRole: {
                    type: String,
                    enum: ['Lead', 'Developer', 'Designer', 'QA', 'Stakeholder'],
                    default: 'Developer',
                },
            },
        ],
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Team', teamSchema);