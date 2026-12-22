import { describe, expect, it } from '@jest/globals';

import { estimateProtocolMinutes } from './protocolEstimate';
import { DEFAULT_CUE_SETTINGS, type SessionSettings } from './settings';

function settings(overrides: Partial<SessionSettings>): SessionSettings {
  return {
    rounds: 3,
    breathsPerRound: 30,
    pace: 'standard',
    ...DEFAULT_CUE_SETTINGS,
    ...overrides,
  };
}

describe('estimateProtocolMinutes', () => {
  it('includes prepare and recovery time while excluding open-ended holds', () => {
    expect(estimateProtocolMinutes(settings({}))).toBe(7);
    expect(estimateProtocolMinutes(settings({ pace: 'slow' }))).toBe(10);
    expect(estimateProtocolMinutes(settings({ pace: 'fast' }))).toBe(5);
  });

  it('scales with rounds and cycles per round', () => {
    const standardFiveRounds = estimateProtocolMinutes(
      settings({ rounds: 5, breathsPerRound: 40 }),
    );
    const standardThreeRounds = estimateProtocolMinutes(settings({}));

    expect(standardFiveRounds).toBe(15);
    expect(standardFiveRounds).toBeGreaterThan(standardThreeRounds);
  });
});
