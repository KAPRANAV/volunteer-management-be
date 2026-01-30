const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    event: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true,
    },
    volunteer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected', 'completed', 'absent'],
        default: 'pending',
    },
    appliedAt: {
        type: Date,
        default: Date.now,
    },
    certificateIssued: {
        type: Boolean,
        default: false,
    },
    hoursContributed: {
        type: Number,
        default: 0,
    }
});

// Prevent duplicate applications
applicationSchema.index({ event: 1, volunteer: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
