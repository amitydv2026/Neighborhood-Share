const request = require('supertest');
const app = require('./app');

// ── Helpers ──────────────────────────────────────────────────────────────────

const register = async (user) => {
  const res = await request(app).post('/api/auth/register').send(user);
  return res.body.token;
};

const createItem = async (token) => {
  const res = await request(app)
    .post('/api/items')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Cordless Drill',
      description: 'A powerful cordless drill for home use',
      category: 'Tools',
      condition: 'Good',
    });
  return res.body;
};

describe('Requests API', () => {
  let ownerToken, borrowerToken, item;

  beforeEach(async () => {
    ownerToken = await register({ name: 'Owner', email: 'owner@req.com', password: 'pass1234' });
    borrowerToken = await register({ name: 'Borrower', email: 'borrower@req.com', password: 'pass1234' });
    item = await createItem(ownerToken);
  });

  // ── POST /api/requests ───────────────────────────────────────────────────

  describe('POST /api/requests', () => {
    it('creates a borrow request', async () => {
      const res = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${borrowerToken}`)
        .send({ itemId: item._id, message: 'Can I borrow this?' });
      expect(res.status).toBe(201);
      expect(res.body.status).toBe('Pending');
    });

    it('returns 400 when requesting own item', async () => {
      const res = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ itemId: item._id });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/own item/i);
    });

    it('returns 400 on duplicate pending request', async () => {
      await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${borrowerToken}`)
        .send({ itemId: item._id });

      const res = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${borrowerToken}`)
        .send({ itemId: item._id });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/already have a pending/i);
    });

    it('returns 400 when itemId is missing', async () => {
      const res = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${borrowerToken}`)
        .send({});
      expect(res.status).toBe(400);
    });

    it('returns 400 for invalid itemId format', async () => {
      const res = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${borrowerToken}`)
        .send({ itemId: 'notanid' });
      expect(res.status).toBe(400);
    });
  });

  // ── Accept / Reject / Return workflow ────────────────────────────────────

  describe('Request status workflow', () => {
    let reqId;

    beforeEach(async () => {
      const res = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${borrowerToken}`)
        .send({ itemId: item._id });
      reqId = res.body._id;
    });

    it('owner can accept a pending request', async () => {
      const res = await request(app)
        .put(`/api/requests/${reqId}/accept`)
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('Accepted');
    });

    it('accepting marks the item as Borrowed', async () => {
      await request(app)
        .put(`/api/requests/${reqId}/accept`)
        .set('Authorization', `Bearer ${ownerToken}`);

      const itemRes = await request(app)
        .get(`/api/items/${item._id}`)
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(itemRes.body.status).toBe('Borrowed');
    });

    it('accepting auto-rejects other pending requests for the same item', async () => {
      const thirdToken = await register({ name: 'Third', email: 'third@req.com', password: 'pass1234' });
      const otherReqRes = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${thirdToken}`)
        .send({ itemId: item._id });

      await request(app)
        .put(`/api/requests/${reqId}/accept`)
        .set('Authorization', `Bearer ${ownerToken}`);

      const myReqs = await request(app)
        .get('/api/requests/my')
        .set('Authorization', `Bearer ${thirdToken}`);
      const otherReq = myReqs.body.find((r) => r._id === otherReqRes.body._id);
      expect(otherReq.status).toBe('Rejected');
    });

    it('owner can reject a pending request', async () => {
      const res = await request(app)
        .put(`/api/requests/${reqId}/reject`)
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('Rejected');
    });

    it('returns 403 when borrower tries to accept', async () => {
      const res = await request(app)
        .put(`/api/requests/${reqId}/accept`)
        .set('Authorization', `Bearer ${borrowerToken}`);
      expect(res.status).toBe(403);
    });

    it('owner can mark accepted request as returned', async () => {
      await request(app)
        .put(`/api/requests/${reqId}/accept`)
        .set('Authorization', `Bearer ${ownerToken}`);

      const res = await request(app)
        .put(`/api/requests/${reqId}/return`)
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('Returned');
    });

    it('borrower can also mark accepted request as returned', async () => {
      await request(app)
        .put(`/api/requests/${reqId}/accept`)
        .set('Authorization', `Bearer ${ownerToken}`);

      const res = await request(app)
        .put(`/api/requests/${reqId}/return`)
        .set('Authorization', `Bearer ${borrowerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('Returned');
    });

    it('returning an item marks it Available again', async () => {
      await request(app)
        .put(`/api/requests/${reqId}/accept`)
        .set('Authorization', `Bearer ${ownerToken}`);
      await request(app)
        .put(`/api/requests/${reqId}/return`)
        .set('Authorization', `Bearer ${ownerToken}`);

      const itemRes = await request(app)
        .get(`/api/items/${item._id}`)
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(itemRes.body.status).toBe('Available');
    });

    it('returns 400 when trying to accept an already-accepted request', async () => {
      await request(app)
        .put(`/api/requests/${reqId}/accept`)
        .set('Authorization', `Bearer ${ownerToken}`);

      const res = await request(app)
        .put(`/api/requests/${reqId}/accept`)
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(400);
    });

    it('returns 400 when trying to return a non-accepted request', async () => {
      const res = await request(app)
        .put(`/api/requests/${reqId}/return`)
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(400);
    });
  });

  // ── GET routes ───────────────────────────────────────────────────────────

  describe('GET /api/requests/my and /received', () => {
    it('returns requests made by the authenticated user', async () => {
      await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${borrowerToken}`)
        .send({ itemId: item._id });

      const res = await request(app)
        .get('/api/requests/my')
        .set('Authorization', `Bearer ${borrowerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
    });

    it('returns requests received by the item owner', async () => {
      await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${borrowerToken}`)
        .send({ itemId: item._id });

      const res = await request(app)
        .get('/api/requests/received')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
    });
  });
});
