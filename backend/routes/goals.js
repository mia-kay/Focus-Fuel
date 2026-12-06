const express = require('express');
const StudyGoal = require('../models/StudyGoal');
const { isPlainObject, isNumberInRange, isValidObjectId } = require('../utils/validation');

const router = express.Router();

function validateGoalPayload(body, isPartial = false) {
    if (!isPlainObject(body) || Object.keys(body).length === 0) {
        return 'Request body must be a non-empty JSON object.';
    }

    const { title, targetStudyHours, targetSleepHours, maxStressLevel, notes, isActive } = body;

    if (!isPartial || title !== undefined) {
        if (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 100) {
            return 'Goal title must be a string between 2 and 100 characters.';
        }
    }

    if (!isPartial || targetStudyHours !== undefined) {
        if (!isNumberInRange(targetStudyHours, 0.5, 24)) {
            return 'Target study hours must be a number between 0.5 and 24.';
        }
    }

    if (!isPartial || targetSleepHours !== undefined) {
        if (!isNumberInRange(targetSleepHours, 1, 24)) {
            return 'Target sleep hours must be a number between 1 and 24.';
        }
    }

    if (!isPartial || maxStressLevel !== undefined) {
        if (!isNumberInRange(maxStressLevel, 0, 10)) {
            return 'Maximum stress level must be a number between 0 and 10.';
        }
    }

    if (notes !== undefined && (typeof notes !== 'string' || notes.trim().length > 300)) {
        return 'Notes must be a string up to 300 characters.';
    }

    if (isActive !== undefined && typeof isActive !== 'boolean') {
        return 'isActive must be a boolean.';
    }

    return null;
}

// POST /api/goals - Create a new study goal
router.post('/', async (req, res) => {
    const validationError = validateGoalPayload(req.body, false);
    if (validationError) {
        return res.status(400).json({ error: validationError });
    }

    const { title, targetStudyHours, targetSleepHours, maxStressLevel, notes = '', isActive = true } = req.body;

    try {
        const goal = new StudyGoal({
            title: title.trim(),
            targetStudyHours,
            targetSleepHours,
            maxStressLevel,
            notes: notes.trim(),
            isActive
        });

        const savedGoal = await goal.save();
        return res.status(201).json(savedGoal);
    } catch (err) {
        console.error('Error creating study goal:', err);
        return res.status(500).json({ error: 'Failed to create study goal.' });
    }
});

// GET /api/goals - List all study goals (active first, then newest)
router.get('/', async (req, res) => {
    try {
        const goals = await StudyGoal.find().sort({ isActive: -1, createdAt: -1 });
        return res.json(goals);
    } catch (err) {
        console.error('Error retrieving study goals:', err);
        return res.status(500).json({ error: 'Failed to retrieve study goals.' });
    }
});

// GET /api/goals/:id - Retrieve a single study goal by ID
router.get('/:id', async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid study goal ID format.' });
    }

    try {
        const goal = await StudyGoal.findById(req.params.id);
        if (!goal) {
            return res.status(404).json({ error: 'Study goal not found.' });
        }
        return res.json(goal);
    } catch (err) {
        console.error('Error retrieving study goal:', err);
        return res.status(500).json({ error: 'Failed to retrieve study goal.' });
    }
});

// PATCH /api/goals/:id - Update study goal fields or toggle active state
router.patch('/:id', async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid study goal ID format.' });
    }

    const validationError = validateGoalPayload(req.body, true);
    if (validationError) {
        return res.status(400).json({ error: validationError });
    }

    const allowedFields = ['title', 'targetStudyHours', 'targetSleepHours', 'maxStressLevel', 'notes', 'isActive'];
    const updates = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updates[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
        }
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'Provide at least one valid field to update.' });
    }

    try {
        const updatedGoal = await StudyGoal.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );
        if (!updatedGoal) {
            return res.status(404).json({ error: 'Study goal not found.' });
        }
        return res.json(updatedGoal);
    } catch (err) {
        console.error('Error updating study goal:', err);
        return res.status(500).json({ error: 'Failed to update study goal.' });
    }
});

// DELETE /api/goals/:id - Delete a study goal by ID
router.delete('/:id', async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid study goal ID format.' });
    }

    try {
        const deleted = await StudyGoal.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'Study goal not found.' });
        }
        return res.json({ message: 'Study goal deleted successfully.', id: req.params.id });
    } catch (err) {
        console.error('Error deleting study goal:', err);
        return res.status(500).json({ error: 'Failed to delete study goal.' });
    }
});

module.exports = router;
module.exports.validateGoalPayload = validateGoalPayload;
