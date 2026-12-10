import assert from 'node:assert/strict';
import test from 'node:test';
import { getActiveMilliseconds } from './activeReadTime.js';

test('counts elapsed time while the article is visible and recently active', () => {
  assert.equal(getActiveMilliseconds(1_000, 11_000, 1_000, true), 10_000);
});

test('stops counting after thirty seconds without activity', () => {
  assert.equal(getActiveMilliseconds(1_000, 61_000, 1_000, true), 30_000);
});

test('does not count time while the tab is hidden', () => {
  assert.equal(getActiveMilliseconds(1_000, 11_000, 1_000, false), 0);
});
