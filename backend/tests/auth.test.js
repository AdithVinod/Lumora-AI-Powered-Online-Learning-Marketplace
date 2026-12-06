import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import User from '../src/models/User.js';
import { sendEmail } from '../src/utils/sendEmail.js';

vi.mock('../src/utils/sendEmail.js', () => ({
  sendEmail: vi.fn().mockResolvedValue(undefined),
}));

const validUser = { name: 'Test User', email: 'test@example.com', password: 'Passw0rd!' };

const register = (overrides = {}) =>
  request(app).post('/api/auth/register').send({ ...validUser, ...overrides });

const login = (email, password) =>
  request(app).post('/api/auth/login').send({ email, password });

const cookieFrom = (res) => res.headers['set-cookie'][0].split(';')[0];

beforeEach(() => {
  vi.clearAllMocks();
});

describe('POST /api/auth/register', () => {
  it('creates a student, returns a token, and never returns the password', async () => {
    const res = await register();

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toMatchObject({ email: 'test@example.com', roles: ['student'] });
    expect(res.body.user.password).toBeUndefined();
    expect(res.headers['set-cookie'].join(';')).toMatch(/refreshToken=.*HttpOnly/);
  });

  it('stores a bcrypt hash, not the plain password', async () => {
    await register();
    const user = await User.findOne({ email: validUser.email }).select('+password');

    expect(user.password).not.toBe(validUser.password);
    expect(user.password).toMatch(/^\$2[aby]\$/);
  });

  it('rejects a weak password with a field error', async () => {
    const res = await register({ password: 'abc' });

    expect(res.status).toBe(422);
    expect(res.body.errors.some((e) => e.field === 'password')).toBe(true);
  });

  it('refuses to let anyone self-register as admin', async () => {
    const res = await register({ role: 'admin' });
    expect(res.status).toBe(422);
  });

  it('rejects a duplicate email', async () => {
    await register();
    const res = await register();
    expect(res.status).toBe(409);
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with the correct credentials', async () => {
    await register();
    const res = await login(validUser.email, validUser.password);

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });

  it('gives the same 401 message for a wrong password and an unknown email', async () => {
    await register();
    const wrong = await login(validUser.email, 'WrongPass1!');
    const unknown = await login('nobody@example.com', 'WrongPass1!');

    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  it('blocks a suspended account only after the password is verified', async () => {
    await register();
    await User.updateOne({ email: validUser.email }, { status: 'suspended' });

    const ok = await login(validUser.email, validUser.password);
    const bad = await login(validUser.email, 'WrongPass1!');

    expect(ok.status).toBe(403);
    expect(bad.status).toBe(401);
  });
});

describe('protect middleware (GET /api/auth/me)', () => {
  it('rejects a missing token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('NO_TOKEN');
  });

  it('rejects a garbage token', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer abc');
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('TOKEN_INVALID');
  });

  it('returns the user for a valid token', async () => {
    const { body } = await register();
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${body.token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(validUser.email);
  });

  it('reports an expired token with TOKEN_EXPIRED', async () => {
    const { body } = await register();
    const expired = jwt.sign({ id: body.user.id }, process.env.JWT_SECRET, { expiresIn: -10 });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expired}`);

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('TOKEN_EXPIRED');
  });

  it('blocks a user who was suspended after getting a valid token', async () => {
    const { body } = await register();
    await User.updateOne({ email: validUser.email }, { status: 'suspended' });
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${body.token}`);

    expect(res.status).toBe(403);
  });
});

describe('refresh token rotation and logout', () => {
  it('rotates the refresh token and rejects the old one', async () => {
    const first = await register();
    const oldCookie = cookieFrom(first);

    const refreshed = await request(app).post('/api/auth/refresh').set('Cookie', oldCookie);
    expect(refreshed.status).toBe(200);
    expect(cookieFrom(refreshed)).not.toBe(oldCookie);

    const replay = await request(app).post('/api/auth/refresh').set('Cookie', oldCookie);
    expect(replay.status).toBe(401);
    expect(replay.body.code).toBe('REFRESH_INVALID');
  });

  it('revokes the session on logout', async () => {
    const first = await register();
    const cookie = cookieFrom(first);

    const out = await request(app).post('/api/auth/logout').set('Cookie', cookie);
    expect(out.status).toBe(200);

    const after = await request(app).post('/api/auth/refresh').set('Cookie', cookie);
    expect(after.status).toBe(401);
  });
});

describe('forgot and reset password', () => {
  const getTokenFromEmail = () => {
    const { html } = sendEmail.mock.calls[0][0];
    return html.match(/reset-password\/([a-f0-9]+)/)[1];
  };

  it('answers identically for known and unknown emails, but only emails real users', async () => {
    await register();
    const known = await request(app).post('/api/auth/forgot-password').send({ email: validUser.email });
    const unknown = await request(app).post('/api/auth/forgot-password').send({ email: 'nobody@example.com' });

    expect(known.status).toBe(200);
    expect(known.body).toEqual(unknown.body);
    expect(sendEmail).toHaveBeenCalledTimes(1);
  });

  it('resets the password once, then kills the link', async () => {
    await register();
    await request(app).post('/api/auth/forgot-password').send({ email: validUser.email });
    const token = getTokenFromEmail();
    const newPassword = 'NewPassw0rd!';

    const reset = await request(app)
      .post(`/api/auth/reset-password/${token}`)
      .send({ password: newPassword, confirmPassword: newPassword });
    expect(reset.status).toBe(200);

    expect((await login(validUser.email, validUser.password)).status).toBe(401);
    expect((await login(validUser.email, newPassword)).status).toBe(200);

    const reuse = await request(app)
      .post(`/api/auth/reset-password/${token}`)
      .send({ password: newPassword, confirmPassword: newPassword });
    expect(reuse.status).toBe(400);
  });

  it('requires matching confirmation and signs out existing sessions', async () => {
    const first = await register();
    const oldCookie = cookieFrom(first);
    await request(app).post('/api/auth/forgot-password').send({ email: validUser.email });
    const token = getTokenFromEmail();

    const mismatch = await request(app)
      .post(`/api/auth/reset-password/${token}`)
      .send({ password: 'NewPassw0rd!', confirmPassword: 'Different1!' });
    expect(mismatch.status).toBe(422);

    await request(app)
      .post(`/api/auth/reset-password/${token}`)
      .send({ password: 'NewPassw0rd!', confirmPassword: 'NewPassw0rd!' });

    const stolen = await request(app).post('/api/auth/refresh').set('Cookie', oldCookie);
    expect(stolen.status).toBe(401);
  });
});