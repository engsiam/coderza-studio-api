import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createApp } from '../src/app.factory';

describe('Coderza Studio API (e2e)', () => {
  let app: INestApplication;
  let server: ReturnType<INestApplication['getHttpServer']>;
  let adminToken: string;
  let memberToken: string;
  let clientToken: string;

  beforeAll(async () => {
    app = await createApp();
    server = app.getHttpServer();

    const login = async (email: string, password: string) => {
      const res = await request(server)
        .post('/api/auth/login')
        .send({ email, password })
        .expect(200);
      return res.body.accessToken as string;
    };
    adminToken = await login('admin@coderza.demo', 'Admin@123');
    memberToken = await login('member@coderza.demo', 'Member@123');
    clientToken = await login('client@coderza.demo', 'Client@123');
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET / serves the landing page', async () => {
    const res = await request(server).get('/').expect(200);
    expect(res.text).toContain('CODERZA');
    expect(res.text).toContain('admin@coderza.demo');
  });

  it('GET /api/health is public and ok', async () => {
    const res = await request(server).get('/api/health').expect(200);
    expect(res.body.status).toBe('ok');
  });

  it('rejects bad credentials with 401', async () => {
    await request(server)
      .post('/api/auth/login')
      .send({ email: 'admin@coderza.demo', password: 'nope-nope' })
      .expect(401);
  });

  it('rejects unauthenticated access to protected routes', async () => {
    await request(server).get('/api/tasks').expect(401);
  });

  it('GET /api/tasks paginates with meta', async () => {
    const res = await request(server)
      .get('/api/tasks?page=1&limit=5')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(res.body.data).toHaveLength(5);
    expect(res.body.meta.total).toBeGreaterThanOrEqual(18);
    expect(res.body.meta.totalPages).toBeGreaterThan(1);
  });

  it('filters tasks by status and search', async () => {
    const res = await request(server)
      .get('/api/tasks?status=done&search=carbon')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0].status).toBe('done');
  });

  it('RBAC: members cannot list users or create clients', async () => {
    await request(server)
      .get('/api/users')
      .set('Authorization', `Bearer ${memberToken}`)
      .expect(403);
    await request(server)
      .post('/api/clients')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ name: 'X Y', company: 'X Co', email: 'x@x.example' })
      .expect(403);
  });

  it('RBAC: clients are read-only', async () => {
    await request(server)
      .get('/api/projects')
      .set('Authorization', `Bearer ${clientToken}`)
      .expect(200);
    await request(server)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ title: 'Client-made task', projectId: 'prj_storefront' })
      .expect(403);
  });

  it('validates DTOs (400 on invalid payload)', async () => {
    await request(server)
      .post('/api/clients')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'A', company: 'B', email: 'not-an-email' })
      .expect(400);
  });

  it('refresh rotation: old refresh token cannot be reused', async () => {
    const login = await request(server)
      .post('/api/auth/login')
      .send({ email: 'manager@coderza.demo', password: 'Manager@123' })
      .expect(200);
    const refreshed = await request(server)
      .post('/api/auth/refresh')
      .send({ refreshToken: login.body.refreshToken })
      .expect(200);
    expect(refreshed.body.accessToken).toBeTruthy();
    await request(server)
      .post('/api/auth/refresh')
      .send({ refreshToken: login.body.refreshToken })
      .expect(401);
  });

  it('creates a task and notifies the assignee', async () => {
    await request(server)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'E2E created task',
        projectId: 'prj_storefront',
        assigneeId: 'usr_member',
      })
      .expect(201);
    const notes = await request(server)
      .get('/api/notifications?unread=true')
      .set('Authorization', `Bearer ${memberToken}`)
      .expect(200);
    expect(
      notes.body.data.some((n: { message: string }) =>
        n.message.includes('E2E created task'),
      ),
    ).toBe(true);
  });

  it('uploads a file and stores its metadata', async () => {
    const res = await request(server)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${memberToken}`)
      .field('projectId', 'prj_storefront')
      .attach('file', Buffer.from('hello coderza'), {
        filename: 'brief.txt',
        contentType: 'text/plain',
      })
      .expect(201);
    expect(res.body.originalName).toBe('brief.txt');
    expect(res.body.size).toBe(13);
  });

  it('GET /api/docs serves Swagger UI', async () => {
    const res = await request(server).get('/api/docs').expect(200);
    expect(res.text.toLowerCase()).toContain('swagger');
  });
});
