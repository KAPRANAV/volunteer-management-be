const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    date: {
        type: Date,
        required: true,
    },
    startTime: String,
    endTime: String,
    location: {
        type: String,
        required: true,
    },
    requiredSkills: [String],
    slots: {
        type: Number,
        required: true,
    },
    filledSlots: {
        type: Number,
        default: 0,
    },
    status: {
        type: String,
        enum: ['open', 'closed', 'completed', 'cancelled'],
        default: 'open',
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
});

module.exports = mongoose.model('Event', eventSchema);
