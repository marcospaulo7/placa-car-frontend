import assert from 'node:assert/strict';
import test from 'node:test';
import { readSmallBody, readSmallJson } from '../lib/server/request-body.ts';

test('rejects a streamed body above the byte limit without a content length', async () => {
  const body = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      controller.enqueue(encoder.encode('éé'));
      controller.enqueue(encoder.encode('é'));
      controller.close();
    },
  });
  const request = new Request('http://localhost', { method: 'POST', body, duplex: 'half' });
  assert.equal(await readSmallBody(request, 5), null);
});

test('reads JSON objects and rejects invalid JSON or non-object payloads', async () => {
  for (const body of ['{', 'null', '[]']) {
    const request = new Request('http://localhost', { method: 'POST', body });
    assert.equal(await readSmallJson(request), null);
  }
  const request = new Request('http://localhost', { method: 'POST', body: '{"id":"local"}' });
  assert.deepEqual(await readSmallJson(request), { id: 'local' });
});
