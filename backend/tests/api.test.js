const test = require('node:test');
const assert = require('node:assert/strict');
const { PassThrough } = require('node:stream');
const http = require('node:http');
const mongoose = require('mongoose');

const app = require('../app');
const StudyLog = require('../models/StudyLog');
const StudyGoal = require('../models/StudyGoal');
const { computeLogMetrics } = require('../routes/logs');

function invokeApp(method, path, { headers = {}, body } = {}) {
    return new Promise((resolve, reject) => {
        const socket = new PassThrough();
        const req = new http.IncomingMessage(socket);
        req.method = method;
        req.url = path;
        req.headers = Object.fromEntries(
            Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
        );

        let payload = null;
        if (body !== undefined) {
            payload = typeof body === 'string' ? body : JSON.stringify(body);
            req.headers['content-length'] = String(Buffer.byteLength(payload));
        }

        const res = new http.ServerResponse(req);
        const chunks = [];
        res.assignSocket(socket);
        res.write = (chunk) => {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            return true;
        };
        res.end = (chunk) => {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            const raw = Buffer.concat(chunks).toString('utf8');
            let parsed = raw;
            try {
                parsed = raw ? JSON.parse(raw) : null;
            } catch {
                // Keep raw text when response is not JSON
            }
            resolve({ status: res.statusCode, headers: res.getHeaders(), body: parsed });
        };

        app(req, res, reject);

        process.nextTick(() => {
            if (payload !== null) {
                req.push(payload);
            }
            req.push(null);
        });
    });
}

test('computeLogMetrics calculates High, Moderate, Low burnout and clamps productivity', () => {
    const high = computeLogMetrics({ study: 8, sleep: 4, breaks: 0, stress: 9 });
    assert.equal(high.burnout, 'High');
    assert.equal(high.productivity, 22);

    const moderate = computeLogMetrics({ study: 5, sleep: 5.5, breaks: 2, stress: 5 });
    assert.equal(moderate.burnout, 'Moderate');

    const low = computeLogMetrics({ study: 5, sleep: 8, breaks: 4, stress: 2 });
    assert.equal(low.burnout, 'Low');
    assert.equal(low.productivity, 100);

    const floored = computeLogMetrics({ study: 0, sleep: 0, breaks: 0, stress: 10 });
    assert.equal(floored.productivity, 0);
});

test('GET /api/health returns 503 when DB is disconnected and 200 when connected', async (t) => {
    const originalDescriptor = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
    t.after(() => {
        if (originalDescriptor) {
            Object.defineProperty(mongoose.connection, 'readyState', originalDescriptor);
        }
    });

    Object.defineProperty(mongoose.connection, 'readyState', { value: 0, configurable: true });
    const downRes = await invokeApp('GET', '/api/health');
    assert.equal(downRes.status, 503);
    assert.equal(downRes.body.database, 'disconnected');

    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });
    const upRes = await invokeApp('GET', '/api/health');
    assert.equal(upRes.status, 200);
    assert.equal(upRes.body.status, 'success');
    assert.equal(upRes.body.database, 'connected');
});

test('POST /api/logs rejects missing body, malformed JSON, and out-of-range inputs with 400', async () => {
    const noBodyRes = await invokeApp('POST', '/api/logs');
    assert.equal(noBodyRes.status, 400);
    assert.match(noBodyRes.body.error, /JSON object/i);

    const arrayBodyRes = await invokeApp('POST', '/api/logs', {
        headers: { 'Content-Type': 'application/json' },
        body: '[]'
    });
    assert.equal(arrayBodyRes.status, 400);
    assert.match(arrayBodyRes.body.error, /JSON object/i);

    const badJsonRes = await invokeApp('POST', '/api/logs', {
        headers: { 'Content-Type': 'application/json' },
        body: '{bad json'
    });
    assert.equal(badJsonRes.status, 400);
    assert.match(badJsonRes.body.error, /Invalid JSON/i);

    const highStressRes = await invokeApp('POST', '/api/logs', {
        headers: { 'Content-Type': 'application/json' },
        body: { study: 4, sleep: 8, breaks: 2, stress: 11 }
    });
    assert.equal(highStressRes.status, 400);
    assert.match(highStressRes.body.error, /between 0 and 10/i);

    const highStudyRes = await invokeApp('POST', '/api/logs', {
        headers: { 'Content-Type': 'application/json' },
        body: { study: 30, sleep: 8, breaks: 2, stress: 4 }
    });
    assert.equal(highStudyRes.status, 400);
});

test('POST /api/logs saves valid entry (including 0 values) and returns 201', async (t) => {
    const saveMock = t.mock.method(StudyLog.prototype, 'save', async function () {
        return {
            _id: '507f1f77bcf86cd799439011',
            study: this.study,
            sleep: this.sleep,
            breaks: this.breaks,
            stress: this.stress,
            burnout: this.burnout,
            productivity: this.productivity,
            recommendation: this.recommendation,
            createdAt: new Date().toISOString()
        };
    });

    const res = await invokeApp('POST', '/api/logs', {
        headers: { 'Content-Type': 'application/json' },
        body: { study: 0, sleep: 8, breaks: 0, stress: 0 }
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.burnout, 'Low');
    assert.equal(res.body.productivity, 96);
    assert.equal(saveMock.mock.callCount(), 1);
});

test('GET /api/logs/:id and DELETE /api/logs/:id handle invalid IDs (400), missing docs (404), and success (200)', async (t) => {
    const badGet = await invokeApp('GET', '/api/logs/not-an-id');
    assert.equal(badGet.status, 400);

    const badDel = await invokeApp('DELETE', '/api/logs/not-an-id');
    assert.equal(badDel.status, 400);

    t.mock.method(StudyLog, 'findById', async () => null);
    const notFoundGet = await invokeApp('GET', '/api/logs/507f1f77bcf86cd799439011');
    assert.equal(notFoundGet.status, 404);

    t.mock.method(StudyLog, 'findByIdAndDelete', async () => ({ _id: '507f1f77bcf86cd799439011' }));
    const okDel = await invokeApp('DELETE', '/api/logs/507f1f77bcf86cd799439011');
    assert.equal(okDel.status, 200);
});

test('StudyGoal endpoints validate payloads, create goals (201), update (200), and delete (200/404)', async (t) => {
    const badGoal = await invokeApp('POST', '/api/goals', {
        headers: { 'Content-Type': 'application/json' },
        body: { title: 'A', targetStudyHours: 5, targetSleepHours: 8, maxStressLevel: 5 }
    });
    assert.equal(badGoal.status, 400);

    t.mock.method(StudyGoal.prototype, 'save', async function () {
        return {
            _id: '507f1f77bcf86cd799439022',
            title: this.title,
            targetStudyHours: this.targetStudyHours,
            targetSleepHours: this.targetSleepHours,
            maxStressLevel: this.maxStressLevel,
            notes: this.notes,
            isActive: this.isActive
        };
    });

    const createGoal = await invokeApp('POST', '/api/goals', {
        headers: { 'Content-Type': 'application/json' },
        body: {
            title: 'Finals Week Balance',
            targetStudyHours: 6,
            targetSleepHours: 8,
            maxStressLevel: 5,
            notes: 'Take breaks every 90 mins'
        }
    });
    assert.equal(createGoal.status, 201);
    assert.equal(createGoal.body.title, 'Finals Week Balance');
    assert.equal(createGoal.body.isActive, true);

    t.mock.method(StudyGoal, 'findByIdAndUpdate', async () => ({
        _id: '507f1f77bcf86cd799439022',
        isActive: false
    }));
    const patchGoal = await invokeApp('PATCH', '/api/goals/507f1f77bcf86cd799439022', {
        headers: { 'Content-Type': 'application/json' },
        body: { isActive: false }
    });
    assert.equal(patchGoal.status, 200);
    assert.equal(patchGoal.body.isActive, false);

    t.mock.method(StudyGoal, 'findByIdAndDelete', async () => null);
    const missingDel = await invokeApp('DELETE', '/api/goals/507f1f77bcf86cd799439022');
    assert.equal(missingDel.status, 404);
});
