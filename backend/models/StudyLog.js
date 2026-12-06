const mongoose = require('mongoose');

const studyLogSchema = new mongoose.Schema({
    study: {
        type: Number,
        required: true,
        min: 0,
        max: 24
    },
    sleep: {
        type: Number,
        required: true,
        min: 0,
        max: 24
    },
    breaks: {
        type: Number,
        required: true,
        min: 0,
        max: 50
    },
    stress: {
        type: Number,
        required: true,
        min: 0,
        max: 10
    },
    burnout: {
        type: String,
        required: true,
        enum: ['Low', 'Moderate', 'High']
    },
    productivity: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    recommendation: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('StudyLog', studyLogSchema);
