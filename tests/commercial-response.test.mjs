import assert from 'node:assert/strict';
import test from 'node:test';
import {
  checkoutDisabledMessage,
  checkoutUnavailableMessage,
  commercialResponseError,
  lookupDisabledMessage,
  lookupUnavailableMessage,
  postCommercial,
} from '../features/consultations/commercial-response.ts';

test('distinguishes explicit lookup suspension from quota and ambiguous failures', () => {
  const disabled = commercialResponseError('lookup', 503, { code: 'PROVIDER_DISABLED' });
  assert.equal(disabled.message, lookupDisabledMessage);
  assert.equal(disabled.disabled, true);

  const exhausted = commercialResponseError('lookup', 503, { status: 'budget_exhausted' });
  assert.equal(exhausted.message, 'O limite de consultas gratuitas foi atingido.');
  assert.equal(exhausted.disabled, false);

  const outage = commercialResponseError('lookup', 503, { code: 'SERVICE_UNAVAILABLE' });
  assert.equal(outage.message, lookupUnavailableMessage);
  assert.equal(outage.disabled, false);
});

test('distinguishes release-gated checkout from an ambiguous failure', () => {
  const disabled = commercialResponseError('checkout', 503, { code: 'CHECKOUT_DISABLED' });
  assert.equal(disabled.message, checkoutDisabledMessage);
  assert.equal(disabled.disabled, true);

  const outage = commercialResponseError('checkout', 503, { code: 'CHECKOUT_UNAVAILABLE' });
  assert.equal(outage.message, checkoutUnavailableMessage);
  assert.equal(outage.disabled, false);
});

test('reuses the existing POST and keeps backend error details private', async (context) => {
  const transport = context.mock.method(globalThis, 'fetch', async () =>
    Response.json({ code: 'UNAVAILABLE', detail: 'internal detail' }, { status: 503 }),
  );

  await assert.rejects(postCommercial('lookup', { plate: 'ABC1D23' }), {
    message: lookupUnavailableMessage,
    disabled: false,
  });
  assert.equal(transport.mock.callCount(), 1);
  assert.equal(transport.mock.calls[0].arguments[0], '/api/consultations');
});
