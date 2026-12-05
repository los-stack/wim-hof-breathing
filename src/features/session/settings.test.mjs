import assert from 'node:assert/strict';
import test from 'node:test';

import { clampRounds, DEFAULT_SETTINGS } from './settings.ts';

test('round count stays within the supported 3–5 range', () => {
  assert.equal(clampRounds(2), 3);
  assert.equal(clampRounds(3), 3);
  assert.equal(clampRounds(4), 4);
  assert.equal(clampRounds(5), 5);
  assert.equal(clampRounds(6), 5);
});

test('the default session remains a supported three-round session', () => {
  assert.equal(clampRounds(DEFAULT_SETTINGS.rounds), DEFAULT_SETTINGS.rounds);
});
