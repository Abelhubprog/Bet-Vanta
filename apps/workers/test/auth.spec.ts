import { describe, it, expect } from 'vitest';
import { doFetch, makeEnv } from './setup';

describe('auth', () => {
  it('verifies test token', async () => {
    const res = await doFetch('/auth/verify', { headers: { Authorization: 'Bearer test' } }, makeEnv());
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.profile.wallet).toBeTruthy();
  });

  it('rejects missing token', async () => {
    const res = await doFetch('/auth/verify');
    expect(res.status).toBe(401);
  });
});
