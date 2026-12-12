const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key_for_listify';
process.env.JWT_EXPIRES_IN = '1d';
process.env.NODE_ENV = 'test';

const app = require('../src/app');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Task = require('../src/models/Task');

// Prevent tests from accidentally mutating the database configured in server/.env
process.env.MONGO_URI = process.env.TEST_MONGO_URI || '';

let server;
let baseUrl;

async function request(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, data };
}

describe('Listify API', () => {
  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health returns 200 ok', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
    assert.equal(res.data.status, 'ok');
  });

  it('rejects unauthenticated access to /api/tasks and /api/auth/me', async () => {
    const tasksRes = await request('/api/tasks');
    assert.equal(tasksRes.status, 401);
    assert.equal(tasksRes.data.success, false);

    const meRes = await request('/api/auth/me');
    assert.equal(meRes.status, 401);
    assert.equal(meRes.data.success, false);
  });

  it('validates registration and login payloads before DB', async () => {
    const badReg = await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'A', email: 'not-an-email', password: '123' },
    });
    assert.equal(badReg.status, 400);

    const badLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'bad', password: '' },
    });
    assert.equal(badLogin.status, 400);
  });

  it('returns 404 for unknown API routes', async () => {
    const res = await request('/api/unknown-endpoint');
    assert.equal(res.status, 404);
    assert.equal(res.data.success, false);
  });

  describe('Database-backed Auth & Task CRUD', { skip: !process.env.TEST_MONGO_URI }, () => {
    let userAToken;
    let userBToken;
    let createdTaskId;

    before(async () => {
      await connectDB();
      await User.deleteMany({});
      await Task.deleteMany({});
    });

    it('registers user A, prevents duplicate email, and fetches /api/auth/me', async () => {
      const reg = await request('/api/auth/register', {
        method: 'POST',
        body: { name: 'Alice', email: 'alice@example.com', password: 'password123' },
      });
      assert.equal(reg.status, 201);
      assert.ok(reg.data.token);
      assert.equal(reg.data.user.email, 'alice@example.com');
      assert.equal(reg.data.user.password, undefined);
      userAToken = reg.data.token;

      const dup = await request('/api/auth/register', {
        method: 'POST',
        body: { name: 'Alice 2', email: 'alice@example.com', password: 'password123' },
      });
      assert.equal(dup.status, 409);

      const me = await request('/api/auth/me', { token: userAToken });
      assert.equal(me.status, 200);
      assert.equal(me.data.user.name, 'Alice');
    });

    it('logs in user A and rejects invalid password', async () => {
      const bad = await request('/api/auth/login', {
        method: 'POST',
        body: { email: 'alice@example.com', password: 'wrongpassword' },
      });
      assert.equal(bad.status, 401);

      const ok = await request('/api/auth/login', {
        method: 'POST',
        body: { email: 'alice@example.com', password: 'password123' },
      });
      assert.equal(ok.status, 200);
      assert.ok(ok.data.token);
    });

    it('performs full Task CRUD, search, status/tag filtering, and ownership enforcement', async () => {
      // Create tasks across different dates (including a past activity date)
      const create1 = await request('/api/tasks', {
        method: 'POST',
        token: userAToken,
        body: {
          title: 'Read Clean Code',
          description: 'Finish chapter 4',
          status: 'todo',
          dueDate: '2026-12-10',
          color: '#FFEE93',
          tag: 'Study',
          repeat: { enabled: true, frequency: 'weekly', days: ['Mon', 'Wed'] },
        },
      });
      assert.equal(create1.status, 201);
      assert.equal(create1.data.task.dueDate, '2026-12-10');
      createdTaskId = create1.data.task._id;

      const create2 = await request('/api/tasks', {
        method: 'POST',
        token: userAToken,
        body: {
          title: 'Morning Run',
          description: '5km around the park',
          status: 'done',
          dueDate: '2026-12-12',
          color: '#D7ECFE',
          tag: 'Daily Routine',
        },
      });
      assert.equal(create2.status, 201);

      // Reject invalid calendar date on create & filter
      const badDateCreate = await request('/api/tasks', {
        method: 'POST',
        token: userAToken,
        body: { title: 'Invalid Date', dueDate: '2026-02-31' },
      });
      assert.equal(badDateCreate.status, 400);

      const badDateFilter = await request('/api/tasks?date=2026-13-01', { token: userAToken });
      assert.equal(badDateFilter.status, 400);

      // Search & status filtering
      const searchRes = await request('/api/tasks?search=Clean', { token: userAToken });
      assert.equal(searchRes.status, 200);
      assert.equal(searchRes.data.tasks.length, 1);
      assert.equal(searchRes.data.counts.total, 2);
      assert.equal(searchRes.data.counts.todo, 1);
      assert.equal(searchRes.data.counts.done, 1);
      assert.equal(searchRes.data.counts.activeDates['2026-12-10'].total, 1);
      assert.equal(searchRes.data.counts.activeDates['2026-12-12'].done, 1);

      // Date filtering (previous activity & combined date + search)
      const dateRes = await request('/api/tasks?date=2026-12-10', { token: userAToken });
      assert.equal(dateRes.status, 200);
      assert.equal(dateRes.data.tasks.length, 1);
      assert.equal(dateRes.data.tasks[0].title, 'Read Clean Code');

      const combinedDateSearch = await request('/api/tasks?date=2026-12-10&search=Clean', {
        token: userAToken,
      });
      assert.equal(combinedDateSearch.status, 200);
      assert.equal(combinedDateSearch.data.tasks.length, 1);

      const statusRes = await request('/api/tasks?status=done', { token: userAToken });
      assert.equal(statusRes.status, 200);
      assert.equal(statusRes.data.tasks.length, 1);
      assert.equal(statusRes.data.tasks[0].title, 'Morning Run');

      const tagRes = await request('/api/tasks?tag=Study', { token: userAToken });
      assert.equal(tagRes.status, 200);
      assert.equal(tagRes.data.tasks.length, 1);

      // Update task including dueDate
      const patchRes = await request(`/api/tasks/${createdTaskId}`, {
        method: 'PATCH',
        token: userAToken,
        body: { status: 'in-progress', title: 'Read Clean Code Ch 5', dueDate: '2026-12-11' },
      });
      assert.equal(patchRes.status, 200);
      assert.equal(patchRes.data.task.status, 'in-progress');
      assert.equal(patchRes.data.task.title, 'Read Clean Code Ch 5');
      assert.equal(patchRes.data.task.dueDate, '2026-12-11');

      // Invalid ObjectId
      const invalidId = await request('/api/tasks/not-a-valid-id', { token: userAToken });
      assert.equal(invalidId.status, 400);

      // Ownership enforcement with User B
      const regB = await request('/api/auth/register', {
        method: 'POST',
        body: { name: 'Bob', email: 'bob@example.com', password: 'password123' },
      });
      userBToken = regB.data.token;

      const forbiddenGet = await request(`/api/tasks/${createdTaskId}`, { token: userBToken });
      assert.equal(forbiddenGet.status, 403);

      const forbiddenPatch = await request(`/api/tasks/${createdTaskId}`, {
        method: 'PATCH',
        token: userBToken,
        body: { status: 'done' },
      });
      assert.equal(forbiddenPatch.status, 403);

      const forbiddenDelete = await request(`/api/tasks/${createdTaskId}`, {
        method: 'DELETE',
        token: userBToken,
      });
      assert.equal(forbiddenDelete.status, 403);

      // Owner deletes task
      const delRes = await request(`/api/tasks/${createdTaskId}`, {
        method: 'DELETE',
        token: userAToken,
      });
      assert.equal(delRes.status, 200);

      const afterDel = await request(`/api/tasks/${createdTaskId}`, { token: userAToken });
      assert.equal(afterDel.status, 404);
    });
  });
});
