const mongoose = require('mongoose');

const TrialSessionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    caseId: String,
    startTime: {
        type: Date,
        default: Date.now
    },
    status: { type: String, enum: ['active', 'ended'], default: 'active' }
});

module.exports = mongoose.model('TrialSession', TrialSessionSchema);
