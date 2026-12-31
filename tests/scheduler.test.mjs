import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dispatchPublication } from '../scheduler/worker.mjs';

test('external scheduler dispatches only the blog workflow with check_only', async () => {
  let call;
  const status = await dispatchPublication('test-token', async (...args) => {
    call = args;
    return new Response(null, { status: 204 });
  });
  assert.equal(status, 204);
  assert.equal(call[0], 'https://api.github.com/repos/bbldr7/bbldr7.github.io/actions/workflows/pages.yml/dispatches');
  assert.equal(call[1].method, 'POST');
  assert.deepEqual(JSON.parse(call[1].body), { ref: 'main', inputs: { check_only: 'true' } });
  assert.equal(call[1].headers.Authorization, 'Bearer test-token');
});

test('external scheduler fails visibly without credentials or on an HTTP error', async () => {
  await assert.rejects(dispatchPublication('', async () => { throw new Error('must not call'); }), /secret is missing/);
  await assert.rejects(dispatchPublication('test-token', async () => new Response(null, { status: 403 })), /HTTP 403/);
});
