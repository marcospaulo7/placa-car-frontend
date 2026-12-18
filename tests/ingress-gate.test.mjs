import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createIngressGate } from '../lib/server/ingress-gate.ts';
test('bounded ingress declines overload before executing expensive handler', async () => {
  const gate = createIngressGate(1);
  let release;
  const pending = gate(() => new Promise(resolve => { release = resolve; }));
  let called = false;
  const rejection = await gate(async () => { called = true; return new Response(); });
  assert.equal(called, false);
  assert.equal(rejection.status, 429);
  assert.equal(rejection.headers.get('Retry-After'), '15');
  release(new Response());
  await pending;
  assert.equal((await gate(async () => new Response())).status, 200);
});
test('exception releases ingress slot', async () => {
  const gate = createIngressGate(1);
  await assert.rejects(gate(async () => { throw Error('test'); }));
  assert.equal((await gate(async () => new Response())).status, 200);
});
