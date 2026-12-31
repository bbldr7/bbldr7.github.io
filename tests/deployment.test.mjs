import { test } from 'node:test';
import assert from 'node:assert/strict';
import { samePublicationState, shouldDeploy } from '../scripts/check-deployment.mjs';

const built = { commit: 'abc', posts: ['episode-1', 'episode-2'] };
const check = (event, live) => shouldDeploy({ event, built, fetchLive: async () => live });

test('scheduled run skips deployment only when the public revision and posts match', async () => {
  assert.equal(await check('schedule', { ...built, posts: [...built.posts] }), false);
  assert.equal(await check('schedule', { ...built, posts: ['episode-1'] }), true);
  assert.equal(await check('schedule', { ...built, commit: 'older' }), true);
  assert.equal(await check('schedule', null), true);
  assert.equal(samePublicationState(built, { commit: 'abc', posts: 'episode-1' }), false);
});

test('failed live manifest fetch falls back to deployment', async () => {
  assert.equal(await shouldDeploy({ event: 'schedule', built, fetchLive: async () => { throw new Error('unavailable'); } }), true);
});

test('push and manual runs always deploy', async () => {
  assert.equal(await check('push', built), true);
  assert.equal(await check('workflow_dispatch', built), true);
});
