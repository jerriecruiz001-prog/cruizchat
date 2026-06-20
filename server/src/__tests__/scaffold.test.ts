/**
 * Phase 1 — Scaffold smoke tests
 * Verifies the server starts, health endpoint responds,
 * and error middleware handles unknown routes correctly.
 */
import request from 'supertest';
import { app } from '../index';

describe('Phase 1 — Server Scaffold', () => {
  describe('GET /health', () => {
    it('returns 200 with status ok', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ status: 'ok' });
      expect(res.body.timestamp).toBeDefined();
    });
  });

  describe('Unknown routes', () => {
    it('returns 404 for unknown GET route', async () => {
      const res = await request(app).get('/api/nonexistent');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });

    it('returns 404 for unknown POST route', async () => {
      const res = await request(app).post('/api/nonexistent');
      expect(res.status).toBe(404);
    });
  });

  describe('CORS', () => {
    it('sets CORS headers on responses', async () => {
      const res = await request(app)
        .get('/health')
        .set('Origin', 'http://localhost:5173');
      expect(res.headers['access-control-allow-origin']).toBeDefined();
    });
  });
});
