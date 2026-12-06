const mongoose = require('mongoose');

const studyGoalSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Goal title is required.'],
            trim: true,
            minlength: [2, 'Goal title must be at least 2 characters.'],
            maxlength: [100, 'Goal title cannot exceed 100 characters.']
        },
        targetStudyHours: {
            type: Number,
            required: [true, 'Target study hours is required.'],
            min: [0.5, 'Target study hours must be at least 0.5.'],
            max: [24, 'Target study hours cannot exceed 24.']
        },
        targetSleepHours: {
            type: Number,
            required: [true, 'Target sleep hours is required.'],
            min: [1, 'Target sleep hours must be at least 1.'],
            max: [24, 'Target sleep hours cannot exceed 24.']
        },
        maxStressLevel: {
            type: Number,
            required: [true, 'Maximum stress level is required.'],
            min: [0, 'Maximum stress level cannot be below 0.'],
            max: [10, 'Maximum stress level cannot exceed 10.']
        },
        notes: {
            type: String,
            trim: true,
            maxlength: [300, 'Notes cannot exceed 300 characters.'],
            default: ''
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('StudyGoal', studyGoalSchema);
