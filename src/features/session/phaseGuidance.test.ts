import { describe, expect, it } from '@jest/globals';

import { PHASE_DESCRIPTIONS } from '@/types/session';

describe('phase guidance copy', () => {
  it('explains the recovery muscle squeeze during the 15 second hold', () => {
    expect(PHASE_DESCRIPTIONS.recovery).toMatch(/15 секунд/);
    expect(PHASE_DESCRIPTIONS.recovery).toMatch(
      /м’язи тазового дна та преса/,
    );
  });
});
