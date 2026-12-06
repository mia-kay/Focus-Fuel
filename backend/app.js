const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const logsRouter = require('./routes/logs');
const goalsRouter = require('./routes/goals');

const app = express();

app.use(cors());
app.use(express.json());

// GET /api/health - Verify API and MongoDB readiness
app.get('/api/health', (req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    const statusCode = dbReady ? 200 : 503;

    return res.status(statusCode).json({
        status: dbReady ? 'success' : 'error',
        database: dbReady ? 'connected' : 'disconnected',
        message: dbReady
            ? 'FocusFuel backend is running!'
            : 'FocusFuel backend is running, but the database is unavailable.',
        timestamp: new Date()
    });
});

app.use('/api/logs', logsRouter);
app.use('/api/goals', goalsRouter);

// Fallback for unknown endpoints
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
});

// Global error handler (including malformed JSON bodies)
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ error: 'Invalid JSON payload.' });
    }

    console.error('Unhandled server error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
});

module.exports = app;
