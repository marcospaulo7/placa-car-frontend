import assert from 'node:assert/strict';
import test from 'node:test';
import { publicIndexingOrigin, publicCanonical, publicIndexablePaths } from '../lib/public-indexing.ts';

test('indexing requires explicit release and a canonical HTTPS origin', () => {
  assert.equal(publicIndexingOrigin({ APP_BASE_URL: 'https://example.test' }), null);
  const release = { PUBLIC_INDEXING_ENABLED: 'true' };
  for (const url of ['http://example.test', 'https://example.test/private', 'https://example.test/?query=1', 'https://user@example.test']) {
    assert.equal(publicIndexingOrigin({ ...release, APP_BASE_URL: url }), null);
  }
  assert.equal(publicIndexingOrigin({ ...release, APP_BASE_URL: 'https://example.test/' })?.origin,
    'https://example.test');
});

test('only explicitly public paths receive canonical URLs after release', () => {
  const env = { PUBLIC_INDEXING_ENABLED: 'true', APP_BASE_URL: 'https://example.test/' };
  assert.deepEqual(publicIndexablePaths.map(path => publicCanonical(path, env)?.href),
    ['https://example.test/', 'https://example.test/guia/compra-veiculo-usado']);
  for (const path of ['/minhas-consultas', '/api/guest-orders', '/checkout', '/report/123', '/?placa=ABC1234', '//evil.test', '/guia/desconhecido']) {
    assert.equal(publicCanonical(path, env), null);
  }
  assert.equal(publicCanonical('/', { ...env, PUBLIC_INDEXING_ENABLED: 'false' }), null);
  assert.equal(publicCanonical('/', { ...env, APP_BASE_URL: 'http://example.test' }), null);
});
