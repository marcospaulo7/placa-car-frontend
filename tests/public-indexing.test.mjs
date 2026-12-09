import assert from 'node:assert/strict';
import test from 'node:test';
import { publicIndexingOrigin } from '../lib/public-indexing.ts';

test('indexing requires explicit release and a canonical HTTPS origin', () => {
  assert.equal(publicIndexingOrigin({ APP_BASE_URL: 'https://example.test' }), null);
  const release = { PUBLIC_INDEXING_ENABLED: 'true' };
  for (const url of ['http://example.test', 'https://example.test/private', 'https://example.test/?query=1', 'https://user@example.test']) {
    assert.equal(publicIndexingOrigin({ ...release, APP_BASE_URL: url }), null);
  }
  assert.equal(publicIndexingOrigin({ ...release, APP_BASE_URL: 'https://example.test/' })?.origin,
    'https://example.test');
});
