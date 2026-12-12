const request = require('supertest');
const app = require('./app');

describe('Auth API', () => {
  const validUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
  };

  // ── POST /api/auth/register ──────────────────────────────────────────────

  describe('POST /api/auth/register', () => {
    it('registers a new user and returns a token', async () => {
      const res = await request(app).post('/api/auth/register').send(validUser);
      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.email).toBe(validUser.email);
      expect(res.body).not.toHaveProperty('password');
    });

    it('returns 400 when name is missing', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'a@b.com', password: 'pass123' });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/name/i);
    });

    it('returns 400 for invalid email format', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'notanemail', password: 'pass123' });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/email/i);
    });

    it('returns 400 when password is too short', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'a@b.com', password: '123' });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/password/i);
    });

    it('returns 400 when email already exists', async () => {
      await request(app).post('/api/auth/register').send(validUser);
      const res = await request(app).post('/api/auth/register').send(validUser);
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/already exists/i);
    });

    it('stores email as lowercase regardless of input casing', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...validUser, email: 'TEST@EXAMPLE.COM' });
      expect(res.status).toBe(201);
      expect(res.body.email).toBe('test@example.com');
    });
  });

  // ── POST /api/auth/login ─────────────────────────────────────────────────

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send(validUser);
    });

    it('logs in with correct credentials and returns a token', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: validUser.email, password: validUser.password });
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
    });

    it('returns 401 for wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: validUser.email, password: 'wrongpassword' });
      expect(res.status).toBe(401);
    });

    it('returns 401 for non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: 'pass123' });
      expect(res.status).toBe(401);
    });

    it('logs in successfully with mixed-case email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'TEST@EXAMPLE.COM', password: validUser.password });
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
    });
  });

  // ── GET /api/auth/me ─────────────────────────────────────────────────────

  describe('GET /api/auth/me', () => {
    it('returns the authenticated user profile', async () => {
      const registerRes = await request(app).post('/api/auth/register').send(validUser);
      const token = registerRes.body.token;

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.email).toBe(validUser.email);
    });

    it('returns 401 when no token is provided', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('returns 401 for a tampered token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer faketoken.fake.fake');
      expect(res.status).toBe(401);
    });
  });
});
