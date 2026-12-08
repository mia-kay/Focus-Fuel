const express = require('express');
const StudyLog = require('../models/StudyLog');
const { isValidObjectId } = require('../utils/validation');
const { computeLogMetrics, validateLogInput } = require('../utils/logHelpers');
const router = express.Router();

// POST /api/logs - Calculate metrics and save new log
router.post('/', async (req, res) => {
  const validationError = validateLogInput(req.body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const { study, sleep, breaks, stress } = req.body;
  const { burnout, productivity, recommendation } = computeLogMetrics({
    study,
    sleep,
    breaks,
    stress,
  });

  try {
    const logEntry = new StudyLog({
      study,
      sleep,
      breaks,
      stress,
      burnout,
      productivity,
      recommendation,
    });

    const savedLog = await logEntry.save();
    return res.status(201).json(savedLog);
  } catch (err) {
    console.error('Error saving study log:', err);
    return res.status(500).json({ error: 'Failed to save study log to database.' });
  }
});

// GET /api/logs - Retrieve all logs, newest first
router.get('/', async (req, res) => {
  try {
    const logs = await StudyLog.find().sort({ createdAt: -1 });
    return res.json(logs);
  } catch (err) {
    console.error('Error retrieving study logs:', err);
    return res.status(500).json({ error: 'Failed to retrieve study logs.' });
  }
});

// GET /api/logs/:id - Retrieve a single log by ID
router.get('/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid study log ID format.' });
  }

  try {
    const log = await StudyLog.findById(req.params.id);
    if (!log) {
      return res.status(404).json({ error: 'Study log not found.' });
    }
    return res.json(log);
  } catch (err) {
    console.error('Error retrieving study log:', err);
    return res.status(500).json({ error: 'Failed to retrieve study log.' });
  }
});

// DELETE /api/logs/:id - Delete a study log by ID
router.delete('/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid study log ID format.' });
  }

  try {
    const deleted = await StudyLog.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Study log not found.' });
    }
    return res.json({ message: 'Study log deleted successfully.', id: req.params.id });
  } catch (err) {
    console.error('Error deleting study log:', err);
    return res.status(500).json({ error: 'Failed to delete study log.' });
  }
});

module.exports = router;
