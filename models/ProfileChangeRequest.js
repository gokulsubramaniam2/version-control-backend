const mongoose = require('mongoose');

const profileChangeRequestSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    requestedName: {
        type: String,
        required: true,
        trim: true
    },
    requestedEmail: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    requestedDepartment: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'REJECTED'],
        default: 'PENDING'
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    reviewedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

module.exports = mongoose.model(
    'ProfileChangeRequest',
    profileChangeRequestSchema
);