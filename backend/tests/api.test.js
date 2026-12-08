const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../app');
const StudyLog = require('../models/StudyLog');
const StudyGoal = require('../models/StudyGoal');
const { computeLogMetrics, validateLogInput } = require('../utils/logHelpers');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 300000);

afterEach(async () => {
  jest.restoreAllMocks();
  if (mongoose.connection.readyState === 1) {
    await Promise.all([StudyLog.deleteMany({}), StudyGoal.deleteMany({})]);
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Pure Helper Functions', () => {
  test('computeLogMetrics calculates High, Moderate, and Low burnout and clamps productivity', () => {
    const high = computeLogMetrics({ study: 8, sleep: 4, breaks: 0, stress: 9 });
    expect(high.burnout).toBe('High');
    expect(high.productivity).toBe(22);
    expect(high.recommendation).toMatch(/High burnout detected/i);

    const moderate = computeLogMetrics({ study: 5, sleep: 5.5, breaks: 2, stress: 5 });
    expect(moderate.burnout).toBe('Moderate');
    expect(moderate.recommendation).toMatch(/slightly imbalanced/i);

    const low = computeLogMetrics({ study: 5, sleep: 8, breaks: 4, stress: 2 });
    expect(low.burnout).toBe('Low');
    expect(low.productivity).toBe(100);
    expect(low.recommendation).toMatch(/Great balance/i);

    const floored = computeLogMetrics({ study: 0, sleep: 0, breaks: 0, stress: 10 });
    expect(floored.productivity).toBe(0);
  });

  test('validateLogInput validates ranges and rejects invalid payloads', () => {
    expect(validateLogInput({ study: 0, sleep: 8, breaks: 0, stress: 0 })).toBeNull();
    expect(validateLogInput(null)).toMatch(/non-empty JSON object/i);
    expect(validateLogInput({ study: 4, sleep: 8, breaks: 2, stress: 11 })).toMatch(
      /between 0 and 10/i
    );
  });
});

describe('GET /api/health', () => {
  test('returns 503 when database is disconnected', async () => {
    await mongoose.disconnect();

    try {
      const res = await request(app).get('/api/health');

      expect(res.status).toBe(503);
      expect(res.body.status).toBe('error');
      expect(res.body.database).toBe('disconnected');
    } finally {
      await mongoose.connect(mongoServer.getUri());
    }
  });

  test('returns 200 when database is connected', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('success');
    expect(res.body.database).toBe('connected');
  });
});

describe('StudyLog API (/api/logs)', () => {
  describe('POST /api/logs', () => {
    test('rejects missing body and non-object JSON payloads with 400', async () => {
      const noBodyRes = await request(app).post('/api/logs');
      expect(noBodyRes.status).toBe(400);
      expect(noBodyRes.body.error).toMatch(/JSON object/i);

      const arrayBodyRes = await request(app)
        .post('/api/logs')
        .set('Content-Type', 'application/json')
        .send('[]');
      expect(arrayBodyRes.status).toBe(400);
      expect(arrayBodyRes.body.error).toMatch(/JSON object/i);
    });

    test('rejects malformed JSON payload with 400', async () => {
      const res = await request(app)
        .post('/api/logs')
        .set('Content-Type', 'application/json')
        .send('{bad json');

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Invalid JSON payload.');
    });

    test('rejects out-of-range or invalid field values with 400', async () => {
      const highStressRes = await request(app)
        .post('/api/logs')
        .send({ study: 4, sleep: 8, breaks: 2, stress: 11 });
      expect(highStressRes.status).toBe(400);
      expect(highStressRes.body.error).toMatch(/between 0 and 10/i);

      const highStudyRes = await request(app)
        .post('/api/logs')
        .send({ study: 30, sleep: 8, breaks: 2, stress: 4 });
      expect(highStudyRes.status).toBe(400);
      expect(highStudyRes.body.error).toMatch(/between 0 and 24/i);

      const negativeSleepRes = await request(app)
        .post('/api/logs')
        .send({ study: 4, sleep: -1, breaks: 2, stress: 4 });
      expect(negativeSleepRes.status).toBe(400);
      expect(negativeSleepRes.body.error).toMatch(/between 0 and 24/i);
    });

    test('saves valid entry including zero values and returns 201', async () => {
      const res = await request(app)
        .post('/api/logs')
        .send({ study: 0, sleep: 8, breaks: 0, stress: 0 });

      expect(res.status).toBe(201);
      expect(res.body._id).toBeDefined();
      expect(res.body.burnout).toBe('Low');
      expect(res.body.productivity).toBe(96);

      const savedInDb = await StudyLog.findById(res.body._id);
      expect(savedInDb).not.toBeNull();
      expect(savedInDb.study).toBe(0);
      expect(savedInDb.sleep).toBe(8);
    });

    test('returns 500 when database save fails', async () => {
      jest.spyOn(console, 'error').mockImplementation(() => {});
      jest.spyOn(StudyLog.prototype, 'save').mockRejectedValueOnce(new Error('DB write error'));

      const res = await request(app)
        .post('/api/logs')
        .send({ study: 5, sleep: 7, breaks: 3, stress: 4 });

      expect(res.status).toBe(500);
      expect(res.body.error).toBe('Failed to save study log to database.');
    });
  });

  describe('GET /api/logs', () => {
    test('returns sorted list of study logs with 200', async () => {
      const older = await StudyLog.create({
        study: 4,
        sleep: 7,
        breaks: 2,
        stress: 3,
        burnout: 'Low',
        productivity: 94,
        recommendation: 'Great balance! Keep maintaining your current routine.',
        createdAt: new Date('2026-01-01T10:00:00Z'),
      });
      const newer = await StudyLog.create({
        study: 6,
        sleep: 6,
        breaks: 3,
        stress: 5,
        burnout: 'Low',
        productivity: 82,
        recommendation: 'Great balance! Keep maintaining your current routine.',
        createdAt: new Date('2026-01-02T10:00:00Z'),
      });

      const res = await request(app).get('/api/logs');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0]._id).toBe(newer._id.toString());
      expect(res.body[1]._id).toBe(older._id.toString());
    });
  });

  describe('GET /api/logs/:id and DELETE /api/logs/:id', () => {
    test('returns 400 for invalid ObjectId format', async () => {
      const badGet = await request(app).get('/api/logs/not-an-id');
      expect(badGet.status).toBe(400);
      expect(badGet.body.error).toBe('Invalid study log ID format.');

      const badDel = await request(app).delete('/api/logs/not-an-id');
      expect(badDel.status).toBe(400);
      expect(badDel.body.error).toBe('Invalid study log ID format.');
    });

    test('returns 404 when study log is not found', async () => {
      const missingId = new mongoose.Types.ObjectId().toString();

      const notFoundGet = await request(app).get(`/api/logs/${missingId}`);
      expect(notFoundGet.status).toBe(404);
      expect(notFoundGet.body.error).toBe('Study log not found.');

      const notFoundDel = await request(app).delete(`/api/logs/${missingId}`);
      expect(notFoundDel.status).toBe(404);
      expect(notFoundDel.body.error).toBe('Study log not found.');
    });

    test('retrieves and deletes an existing study log with 200', async () => {
      const created = await StudyLog.create({
        study: 4,
        sleep: 8,
        breaks: 2,
        stress: 2,
        burnout: 'Low',
        productivity: 100,
        recommendation: 'Great balance! Keep maintaining your current routine.',
      });
      const id = created._id.toString();

      const okGet = await request(app).get(`/api/logs/${id}`);
      expect(okGet.status).toBe(200);
      expect(okGet.body._id).toBe(id);

      const okDel = await request(app).delete(`/api/logs/${id}`);
      expect(okDel.status).toBe(200);
      expect(okDel.body).toEqual({
        message: 'Study log deleted successfully.',
        id,
      });

      const afterDelete = await StudyLog.findById(id);
      expect(afterDelete).toBeNull();
    });
  });
});

describe('StudyGoal API (/api/goals)', () => {
  test('POST /api/goals validates payload and rejects invalid inputs with 400', async () => {
    const res = await request(app)
      .post('/api/goals')
      .send({ title: 'A', targetStudyHours: 5, targetSleepHours: 8, maxStressLevel: 5 });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/between 2 and 100 characters/i);
  });

  test('POST /api/goals creates a valid goal and returns 201', async () => {
    const res = await request(app).post('/api/goals').send({
      title: '  Finals Week Balance  ',
      targetStudyHours: 6,
      targetSleepHours: 8,
      maxStressLevel: 5,
      notes: 'Take breaks every 90 mins',
    });

    expect(res.status).toBe(201);
    expect(res.body._id).toBeDefined();
    expect(res.body.title).toBe('Finals Week Balance');
    expect(res.body.isActive).toBe(true);

    const savedInDb = await StudyGoal.findById(res.body._id);
    expect(savedInDb).not.toBeNull();
    expect(savedInDb.title).toBe('Finals Week Balance');
  });

  test('GET /api/goals and GET /api/goals/:id handle retrieval, invalid IDs, and missing goals', async () => {
    const created = await StudyGoal.create({
      title: 'Finals Week Balance',
      targetStudyHours: 6,
      targetSleepHours: 8,
      maxStressLevel: 5,
      isActive: true,
    });

    const listRes = await request(app).get('/api/goals');
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0]._id).toBe(created._id.toString());

    const badIdRes = await request(app).get('/api/goals/invalid-id');
    expect(badIdRes.status).toBe(400);
    expect(badIdRes.body.error).toBe('Invalid study goal ID format.');

    const missingId = new mongoose.Types.ObjectId().toString();
    const missingRes = await request(app).get(`/api/goals/${missingId}`);
    expect(missingRes.status).toBe(404);
    expect(missingRes.body.error).toBe('Study goal not found.');
  });

  test('PATCH /api/goals/:id updates valid fields and handles 400/404', async () => {
    const created = await StudyGoal.create({
      title: 'Finals Week Balance',
      targetStudyHours: 6,
      targetSleepHours: 8,
      maxStressLevel: 5,
      isActive: true,
    });
    const id = created._id.toString();

    const badIdRes = await request(app).patch('/api/goals/invalid-id').send({ isActive: false });
    expect(badIdRes.status).toBe(400);

    const unknownFieldsRes = await request(app)
      .patch(`/api/goals/${id}`)
      .send({ unknownField: 'value' });
    expect(unknownFieldsRes.status).toBe(400);
    expect(unknownFieldsRes.body.error).toMatch(/at least one valid field/i);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app)
      .patch(`/api/goals/${missingId}`)
      .send({ isActive: false });
    expect(notFoundRes.status).toBe(404);

    const patchRes = await request(app).patch(`/api/goals/${id}`).send({ isActive: false });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.isActive).toBe(false);

    const updatedInDb = await StudyGoal.findById(id);
    expect(updatedInDb.isActive).toBe(false);
  });

  test('DELETE /api/goals/:id handles missing records (404) and successful deletion (200)', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    const missingDel = await request(app).delete(`/api/goals/${missingId}`);
    expect(missingDel.status).toBe(404);
    expect(missingDel.body.error).toBe('Study goal not found.');

    const created = await StudyGoal.create({
      title: 'Temporary Goal',
      targetStudyHours: 4,
      targetSleepHours: 8,
      maxStressLevel: 4,
    });
    const id = created._id.toString();

    const okDel = await request(app).delete(`/api/goals/${id}`);
    expect(okDel.status).toBe(200);
    expect(okDel.body).toEqual({
      message: 'Study goal deleted successfully.',
      id,
    });

    const afterDelete = await StudyGoal.findById(id);
    expect(afterDelete).toBeNull();
  });
});

describe('Unknown Endpoints', () => {
  test('returns 404 JSON for unrecognized routes', async () => {
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Endpoint not found.');
  });
});
