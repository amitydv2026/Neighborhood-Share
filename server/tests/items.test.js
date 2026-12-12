const request = require('supertest');
const app = require('./app');

// ── Helpers ──────────────────────────────────────────────────────────────────

const registerAndLogin = async (overrides = {}) => {
  const user = {
    name: 'Item Owner',
    email: 'owner@example.com',
    password: 'password123',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(user);
  return res.body.token;
};

const validItem = {
  title: 'Power Drill',
  description: 'A strong cordless power drill for home use',
  category: 'Tools',
  condition: 'Good',
};

describe('Items API', () => {
  let token;

  beforeEach(async () => {
    token = await registerAndLogin();
  });

  // ── POST /api/items ──────────────────────────────────────────────────────

  describe('POST /api/items', () => {
    it('creates an item and returns 201', async () => {
      const res = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${token}`)
        .send(validItem);
      expect(res.status).toBe(201);
      expect(res.body.title).toBe(validItem.title);
      expect(res.body.status).toBe('Available');
    });

    it('returns 400 when title is missing', async () => {
      const { title, ...rest } = validItem;
      const res = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${token}`)
        .send(rest);
      expect(res.status).toBe(400);
    });

    it('returns 400 when description is too short', async () => {
      const res = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...validItem, description: 'Short' });
      expect(res.status).toBe(400);
    });

    it('returns 400 for an invalid category', async () => {
      const res = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...validItem, category: 'Vehicles' });
      expect(res.status).toBe(400);
    });

    it('returns 401 when unauthenticated', async () => {
      const res = await request(app).post('/api/items').send(validItem);
      expect(res.status).toBe(401);
    });
  });

  // ── GET /api/items ───────────────────────────────────────────────────────

  describe('GET /api/items', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${token}`)
        .send(validItem);
    });

    it('returns all items', async () => {
      const res = await request(app)
        .get('/api/items')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
    });

    it('filters by category', async () => {
      await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...validItem, title: 'Science Book', description: 'A good science textbook', category: 'Books' });

      const res = await request(app)
        .get('/api/items?category=Books')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].category).toBe('Books');
    });

    it('searches by keyword in title', async () => {
      const res = await request(app)
        .get('/api/items?search=drill')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
    });

    it('returns empty array when search has no match', async () => {
      const res = await request(app)
        .get('/api/items?search=xyz_nonexistent')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(0);
    });
  });

  // ── GET /api/items/:id ───────────────────────────────────────────────────

  describe('GET /api/items/:id', () => {
    it('returns a single item by ID', async () => {
      const created = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${token}`)
        .send(validItem);

      const res = await request(app)
        .get(`/api/items/${created.body._id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body._id).toBe(created.body._id);
    });

    it('returns 400 for an invalid ObjectId', async () => {
      const res = await request(app)
        .get('/api/items/notanid')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(400);
    });

    it('returns 404 for a non-existent item', async () => {
      const res = await request(app)
        .get('/api/items/64a1b2c3d4e5f6a7b8c9d0e1')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(404);
    });
  });

  // ── PUT /api/items/:id ───────────────────────────────────────────────────

  describe('PUT /api/items/:id', () => {
    it('updates an item owned by the user', async () => {
      const created = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${token}`)
        .send(validItem);

      const res = await request(app)
        .put(`/api/items/${created.body._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Updated Drill' });
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Updated Drill');
    });

    it('returns 403 when another user tries to update', async () => {
      const created = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${token}`)
        .send(validItem);

      const otherToken = await registerAndLogin({ email: 'other@example.com' });
      const res = await request(app)
        .put(`/api/items/${created.body._id}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ title: 'Hacked' });
      expect(res.status).toBe(403);
    });
  });

  // ── DELETE /api/items/:id ────────────────────────────────────────────────

  describe('DELETE /api/items/:id', () => {
    it('deletes an item owned by the user', async () => {
      const created = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${token}`)
        .send(validItem);

      const res = await request(app)
        .delete(`/api/items/${created.body._id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/removed/i);
    });

    it('returns 403 when another user tries to delete', async () => {
      const created = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${token}`)
        .send(validItem);

      const otherToken = await registerAndLogin({ email: 'other2@example.com' });
      const res = await request(app)
        .delete(`/api/items/${created.body._id}`)
        .set('Authorization', `Bearer ${otherToken}`);
      expect(res.status).toBe(403);
    });
  });

  // ── GET /api/items/my ────────────────────────────────────────────────────

  describe('GET /api/items/my', () => {
    it('returns only items belonging to the authenticated user', async () => {
      await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${token}`)
        .send(validItem);

      const otherToken = await registerAndLogin({ email: 'other3@example.com' });
      await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ ...validItem, title: 'Other User Drill', description: 'Belongs to other user only' });

      const res = await request(app)
        .get('/api/items/my')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].title).toBe(validItem.title);
    });
  });
});
