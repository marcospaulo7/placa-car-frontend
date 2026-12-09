import assert from 'node:assert/strict';
import test from 'node:test';
import { isTrustedOrigin } from '../lib/server/request-origin.ts';

test('normalizes a configured origin and rejects mismatches or untrusted configuration', () => {
  const origin = 'https://example.test';
  assert.equal(isTrustedOrigin(origin, { APP_BASE_URL: origin + '/' }), true);
  assert.equal(isTrustedOrigin(origin, { APP_BASE_URL: origin + '/path' }), false);
  assert.equal(isTrustedOrigin('https://other.test', { APP_BASE_URL: origin }), false);
  assert.equal(isTrustedOrigin(origin, {}), false);
});

test('uses the platform domain when no explicit origin is configured', () => {
  const origin = 'https://placa-car.up.railway.app';
  const env = { NODE_ENV: 'production', RAILWAY_PUBLIC_DOMAIN: 'placa-car.up.railway.app' };
  assert.equal(isTrustedOrigin(origin, env), true);
  assert.equal(isTrustedOrigin(origin, { ...env, APP_BASE_URL: 'invalid' }), false);
  assert.equal(isTrustedOrigin('http://localhost:3000', { NODE_ENV: 'production', APP_BASE_URL: 'http://localhost:3000' }), false);
});
