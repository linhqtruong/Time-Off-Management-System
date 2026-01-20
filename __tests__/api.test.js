const request = require('supertest');
const app = require('../server');
const { closeDatabase, initializeDatabase } = require('../database/db');

describe('API Health Check', () => {
  afterAll(async () => {
    await closeDatabase();
  });

  test('GET /api/health should return ok status', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(response.body.message).toBeTruthy();
  });
});

describe('Authentication API', () => {
  let testUser = {
    email: 'test@example.com',
    password: 'password123',
    firstName: 'Test',
    lastName: 'User',
    role: 'employee'
  };

  afterAll(async () => {
    await closeDatabase();
  });

  test('POST /api/auth/register should create a new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('User registered successfully');
    expect(response.body.userId).toBeTruthy();
  });

  test('POST /api/auth/register should fail with duplicate email', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    expect(response.status).toBe(409);
    expect(response.body.error).toBe('Email already registered');
  });

  test('POST /api/auth/login should return token with valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password
      });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeTruthy();
    expect(response.body.user.email).toBe(testUser.email);
    expect(response.body.user.firstName).toBe(testUser.firstName);
  });

  test('POST /api/auth/login should fail with invalid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: 'wrongpassword'
      });

    expect(response.status).toBe(401);
    expect(response.body.error).toBe('Invalid credentials');
  });
});

describe('Protected Routes', () => {
  let authToken;
  let userId;

  beforeAll(async () => {
    // Register and login a test user
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'protected@example.com',
        password: 'password123',
        firstName: 'Protected',
        lastName: 'Test',
        role: 'employee'
      });
    
    userId = registerResponse.body.userId;

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'protected@example.com',
        password: 'password123'
      });

    authToken = loginResponse.body.token;
  });

  afterAll(async () => {
    await closeDatabase();
  });

  test('GET /api/users/me should return user profile with valid token', async () => {
    const response = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.email).toBe('protected@example.com');
  });

  test('GET /api/users/me should fail without token', async () => {
    const response = await request(app)
      .get('/api/users/me');

    expect(response.status).toBe(401);
    expect(response.body.error).toBe('Access token required');
  });

  test('GET /api/users/balance should return leave balance', async () => {
    const response = await request(app)
      .get('/api/users/balance')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.annualLeaveDays).toBe(20);
    expect(response.body.sickLeaveDays).toBe(10);
  });
});

describe('Time Off Requests', () => {
  let authToken;
  let managerToken;
  let requestId;

  beforeAll(async () => {
    // Create employee user
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'employee@example.com',
        password: 'password123',
        firstName: 'Employee',
        lastName: 'User',
        role: 'employee'
      });

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'employee@example.com',
        password: 'password123'
      });

    authToken = loginResponse.body.token;

    // Create manager user
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'manager@example.com',
        password: 'password123',
        firstName: 'Manager',
        lastName: 'User',
        role: 'manager'
      });

    const managerLoginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'manager@example.com',
        password: 'password123'
      });

    managerToken = managerLoginResponse.body.token;
  });

  afterAll(async () => {
    await closeDatabase();
  });

  test('POST /api/requests should create a time-off request', async () => {
    const response = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        leaveType: 'annual',
        startDate: '2024-01-15',
        endDate: '2024-01-19',
        days: 5,
        reason: 'Vacation'
      });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('Time-off request submitted successfully');
    expect(response.body.requestId).toBeTruthy();
    
    requestId = response.body.requestId;
  });

  test('GET /api/requests should return user requests', async () => {
    const response = await request(app)
      .get('/api/requests')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test('GET /api/requests/pending should return pending requests for manager', async () => {
    const response = await request(app)
      .get('/api/requests/pending')
      .set('Authorization', `Bearer ${managerToken}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test('GET /api/requests/pending should fail for non-manager', async () => {
    const response = await request(app)
      .get('/api/requests/pending')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(403);
    expect(response.body.error).toBe('Manager access required');
  });

  test('PATCH /api/requests/:id/review should approve request (manager)', async () => {
    const response = await request(app)
      .patch(`/api/requests/${requestId}/review`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        status: 'approved',
        reviewComment: 'Approved for vacation'
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('approved');
  });

  test('POST /api/requests should fail with insufficient balance', async () => {
    const response = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        leaveType: 'annual',
        startDate: '2024-02-01',
        endDate: '2024-02-28',
        days: 30,
        reason: 'Long vacation'
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('Insufficient leave balance');
  });
});
