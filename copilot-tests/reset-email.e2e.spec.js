const { test, expect } = require('@playwright/test');

const BASE = 'http://localhost:8080';
const unique = () => `reset_${Date.now()}_${Math.floor(Math.random() * 10000)}@test.com`;

async function createUser(request, email) {
  const res = await request.post(`${BASE}/api/auth/register`, {
    data: { name: 'Reset Flow User', email, password: 'pass1234' },
  });
  expect(res.status()).toBe(201);
  return email;
}

async function loginUser(request, email) {
  const res = await request.post(`${BASE}/api/auth/login`, {
    data: { email, password: 'pass1234' },
  });
  expect(res.status()).toBe(200);
  return res;
}

test.describe('EPMCDMETST-55705 | Reset email flow', () => {
  test('successfully updates email with correct current password', async ({ request }) => {
    const email = unique();
    await createUser(request, email);
    await loginUser(request, email);

    const response = await request.post(`${BASE}/api/auth/reset-email`, {
      data: { currentPassword: 'pass1234', newEmail: `updated_${email}` },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.message).toBe('Email updated successfully.');
    expect(body.user.email).toBe(`updated_${email}`);
  });

  test('rejects reset when current password is incorrect', async ({ request }) => {
    const email = unique();
    await createUser(request, email);
    await loginUser(request, email);

    const response = await request.post(`${BASE}/api/auth/reset-email`, {
      data: { currentPassword: 'wrong-password', newEmail: `updated_${email}` },
    });

    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.error).toBe('Current password is incorrect.');
  });

  test('rejects reset when new email is already registered', async ({ request }) => {
    const firstEmail = unique();
    const secondEmail = unique();
    await createUser(request, firstEmail);
    await createUser(request, secondEmail);
    await loginUser(request, firstEmail);

    const response = await request.post(`${BASE}/api/auth/reset-email`, {
      data: { currentPassword: 'pass1234', newEmail: secondEmail },
    });

    expect(response.status()).toBe(409);
    const body = await response.json();
    expect(body.error).toBe('The provided email is already in use.');
  });

  test('rejects reset when new email format is invalid', async ({ request }) => {
    const email = unique();
    await createUser(request, email);
    await loginUser(request, email);

    const response = await request.post(`${BASE}/api/auth/reset-email`, {
      data: { currentPassword: 'pass1234', newEmail: 'bad-email' },
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('Invalid email format.');
  });
});
