import { describe, expect, it } from '@jest/globals';

import {
  DEFAULT_SETTINGS,
  MAX_ROUNDS,
  MIN_ROUNDS,
  PACE_ORDER,
  PROTOCOL_PRESETS,
  getProtocolPreset,
  getProtocolPresetSelection,
  isValidSessionSettings,
} from './settings';

describe('protocol settings', () => {
  it('accepts only the bounded rounds, cycle counts, and available paces', () => {
    for (let rounds = MIN_ROUNDS; rounds <= MAX_ROUNDS; rounds += 1) {
      for (const breathsPerRound of [30, 40]) {
        for (const pace of PACE_ORDER) {
          expect(
            isValidSessionSettings({ rounds, breathsPerRound, pace }),
          ).toBe(true);
        }
      }
    }

    for (const rounds of [MIN_ROUNDS - 1, MAX_ROUNDS + 1, 3.5]) {
      expect(
        isValidSessionSettings({
          ...DEFAULT_SETTINGS,
          rounds,
        }),
      ).toBe(false);
    }
    for (const breathsPerRound of [29, 41]) {
      expect(
        isValidSessionSettings({
          ...DEFAULT_SETTINGS,
          breathsPerRound,
        }),
      ).toBe(false);
    }
    expect(
      isValidSessionSettings({ ...DEFAULT_SETTINGS, pace: 'unavailable' }),
    ).toBe(false);
  });

  it('identifies preset settings and marks modified values as custom', () => {
    for (const preset of PROTOCOL_PRESETS) {
      expect(getProtocolPresetSelection(preset.settings)).toBe(preset.id);
      expect(getProtocolPreset(preset.id).settings).toEqual(preset.settings);
    }

    expect(
      getProtocolPresetSelection({ ...DEFAULT_SETTINGS, pace: 'fast' }),
    ).toBe('custom');
    expect(
      getProtocolPresetSelection(getProtocolPreset('standard').settings),
    ).toBe('standard');
  });
});
