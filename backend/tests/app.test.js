'use strict';

const request = require('supertest');
const { app } = require('../src/server');
const mongoModels = require('../src/models/mongo');
const sqlModels = require('../src/models/sql');
const {
  canDonate,
  getCompatibleDonors,
  isValidBloodGroup,
} = require('../src/utils/bloodCompatibility');

describe('Hemos Backend — Core & Smoke Tests', () => {
  test('All MongoDB Mongoose models load cleanly', () => {
    expect(mongoModels.User).toBeDefined();
    expect(mongoModels.Donor).toBeDefined();
    expect(mongoModels.Hospital).toBeDefined();
    expect(mongoModels.BloodBank).toBeDefined();
    expect(mongoModels.EmergencyRequest).toBeDefined();
    expect(mongoModels.Inventory).toBeDefined();
    expect(mongoModels.DonationCamp).toBeDefined();
    expect(mongoModels.AbuseReport).toBeDefined();
    expect(mongoModels.AuditLog).toBeDefined();
  });

  test('All PostgreSQL Sequelize models load cleanly', () => {
    expect(sqlModels.UserProfile).toBeDefined();
    expect(sqlModels.DonationRecord).toBeDefined();
    expect(sqlModels.RequestLog).toBeDefined();
    expect(sqlModels.InventorySnapshot).toBeDefined();
    expect(sqlModels.AnalyticsEvent).toBeDefined();
    expect(sqlModels.sequelize).toBeDefined();
  });

  test('GET /api/health returns 200 with service status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.service).toBe('hemos-backend');
  });

  test('GET / renders SSR index page with layout', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(res.text).toContain('Welcome to Hemos');
    expect(res.text).toContain('/api/health');
  });

  test('Protected endpoints reject unauthenticated requests with 401', async () => {
    const meRes = await request(app).get('/api/auth/me');
    expect(meRes.status).toBe(401);

    const adminRes = await request(app).get('/api/admin/stats');
    expect(adminRes.status).toBe(401);

    const reqRes = await request(app).post('/api/requests').send({ bloodGroup: 'O-' });
    expect(reqRes.status).toBe(401);
  });

  test('Unknown route returns 404 JSON error', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('Blood compatibility utility works accurately', () => {
    expect(isValidBloodGroup('O-')).toBe(true);
    expect(isValidBloodGroup('XYZ')).toBe(false);
    expect(canDonate('O-', 'AB+')).toBe(true);
    expect(canDonate('AB+', 'O-')).toBe(false);
    expect(getCompatibleDonors('O-')).toEqual(['O-']);
    expect(getCompatibleDonors('AB+')).toHaveLength(8);
  });
});
