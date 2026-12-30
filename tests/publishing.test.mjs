import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isPublished, groupSeries, recentFirst, seriesNeighbors, publicationDate } from '../src/lib/publishing.mjs';

const scheduled = '2027-01-03T18:15:00+09:00';
const instant = Date.parse(scheduled);
const approved = { date: new Date('2027-01-03'), publishAt: new Date(scheduled), draft: false };

test('draft stays hidden after the scheduled time', () => {
  assert.equal(isPublished({ ...approved, draft: true }, instant + 1), false);
  assert.equal(isPublished({ ...approved, draft: undefined }, instant + 1), false);
});
test('future post is hidden until the exact KST publication time', () => {
  assert.equal(isPublished(approved, instant - 1), false);
  assert.equal(isPublished(approved, instant), true);
  assert.equal(isPublished(approved, instant + 1), true);
});
test('without a scheduled time, the date controls when an approved post appears', () => {
  assert.equal(isPublished({ date: new Date('2026-12-30'), draft: false }, instant), true);
  assert.equal(isPublished({ date: new Date('2027-01-10'), draft: false }, instant), false);
});
test('invalid publication time never appears', () => {
  assert.equal(isPublished({ ...approved, publishAt: 'invalid' }, instant), false);
});
test('displayed date uses Seoul time', () => {
  assert.equal(publicationDate({ ...approved, publishAt: '2027-01-02T15:15:00Z' }), '2027-01-03');
});
test('series are ordered by episode and only visible entries get neighbors', () => {
  const make = (id, order, series = 'Example') => ({ id, data: { ...approved, series, seriesOrder: order } });
  const first = make('first', 1), third = make('third', 3), other = make('other', 1, 'Other');
  assert.deepEqual(groupSeries([third, first, other])[0].posts.map(p => p.id), ['first', 'third']);
  assert.equal(seriesNeighbors(first, [third, first, other]).next.id, 'third');
  assert.equal(seriesNeighbors(third, [third, first, other]).previous.id, 'first');
  assert.equal(seriesNeighbors(third, [third, first, other]).next, undefined);
  assert.deepEqual(recentFirst([{ id: 'old', data: { ...approved, publishAt: new Date(instant - 1) } }, first]).map(p => p.id), ['first', 'old']);
});
