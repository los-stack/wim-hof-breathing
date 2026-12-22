export type BreathingPace = 'slow' | 'standard' | 'fast';

export type PaceOption = {
  id: BreathingPace;
  label: string;
  inhaleMs: number;
  exhaleMs: number;
};

export type SessionSettings = {
  rounds: number;
  breathsPerRound: number;
  pace: BreathingPace;
  hapticsEnabled: boolean;
  audioEnabled: boolean;
  ambientEnabled: boolean;
  remindersEnabled: boolean;
};

export const DEFAULT_CUE_SETTINGS = {
  hapticsEnabled: true,
  audioEnabled: true,
  ambientEnabled: true,
  remindersEnabled: false,
} as const;

export type ProtocolPresetId =
  | 'slow'
  | 'standard'
  | 'four-rounds'
  | 'five-rounds';
export type ProtocolPresetSelection = ProtocolPresetId | 'custom';

export type ProtocolPreset = {
  id: ProtocolPresetId;
  name: string;
  description: string;
  settings: SessionSettings;
};

export const MIN_ROUNDS = 3;
export const MAX_ROUNDS = 5;
export const BREATH_COUNT_OPTIONS = [30, 40] as const;

export const DEFAULT_SETTINGS: SessionSettings = {
  rounds: 3,
  breathsPerRound: 30,
  pace: 'standard',
  ...DEFAULT_CUE_SETTINGS,
};

export const PACE_ORDER: BreathingPace[] = ['slow', 'standard', 'fast'];

export const PACE_OPTIONS: Record<BreathingPace, PaceOption> = {
  slow: { id: 'slow', label: 'Повільний', inhaleMs: 3000, exhaleMs: 3000 },
  standard: { id: 'standard', label: 'Середній', inhaleMs: 2000, exhaleMs: 2000 },
  fast: { id: 'fast', label: 'Швидкий', inhaleMs: 1500, exhaleMs: 1500 },
};

export const PROTOCOL_PRESETS: readonly ProtocolPreset[] = [
  {
    id: 'slow',
    name: 'Повільний темп',
    description: '3 раунди, 30 циклів за раунд, повільний темп.',
    settings: { ...DEFAULT_CUE_SETTINGS, rounds: 3, breathsPerRound: 30, pace: 'slow' },
  },
  {
    id: 'standard',
    name: 'Звичний темп',
    description: '3 раунди, 30 циклів за раунд, середній темп.',
    settings: DEFAULT_SETTINGS,
  },
  {
    id: 'four-rounds',
    name: 'Чотири раунди',
    description: '4 раунди, 40 циклів за раунд, середній темп.',
    settings: { ...DEFAULT_CUE_SETTINGS, rounds: 4, breathsPerRound: 40, pace: 'standard' },
  },
  {
    id: 'five-rounds',
    name: 'П’ять раундів',
    description: '5 раундів, 40 циклів за раунд, середній темп.',
    settings: { ...DEFAULT_CUE_SETTINGS, rounds: 5, breathsPerRound: 40, pace: 'standard' },
  },
];

export function isValidSessionSettings(value: unknown): value is SessionSettings {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const settings = value as Record<string, unknown>;
  const hasValidCues = (
    [
      'hapticsEnabled',
      'audioEnabled',
      'ambientEnabled',
      'remindersEnabled',
    ] as const
  ).every(
    (key) =>
      settings[key] === undefined || typeof settings[key] === 'boolean',
  );

  return (
    Number.isInteger(settings.rounds) &&
    (settings.rounds as number) >= MIN_ROUNDS &&
    (settings.rounds as number) <= MAX_ROUNDS &&
    BREATH_COUNT_OPTIONS.includes(settings.breathsPerRound as 30 | 40) &&
    typeof settings.pace === 'string' &&
    Object.prototype.hasOwnProperty.call(PACE_OPTIONS, settings.pace) &&
    hasValidCues
  );
}

export function normalizeSessionSettings(
  settings: SessionSettings,
): SessionSettings {
  return {
    rounds: settings.rounds,
    breathsPerRound: settings.breathsPerRound,
    pace: settings.pace,
    hapticsEnabled:
      settings.hapticsEnabled ?? DEFAULT_CUE_SETTINGS.hapticsEnabled,
    audioEnabled: settings.audioEnabled ?? DEFAULT_CUE_SETTINGS.audioEnabled,
    ambientEnabled:
      settings.ambientEnabled ?? DEFAULT_CUE_SETTINGS.ambientEnabled,
    remindersEnabled:
      settings.remindersEnabled ?? DEFAULT_CUE_SETTINGS.remindersEnabled,
  };
}

export function getProtocolPresetSelection(
  settings: SessionSettings,
): ProtocolPresetSelection {
  return (
    PROTOCOL_PRESETS.find(
      (preset) =>
        preset.settings.rounds === settings.rounds &&
        preset.settings.breathsPerRound === settings.breathsPerRound &&
        preset.settings.pace === settings.pace,
    )?.id ?? 'custom'
  );
}

export function getProtocolPreset(id: ProtocolPresetId): ProtocolPreset {
  const preset = PROTOCOL_PRESETS.find((item) => item.id === id);
  if (!preset) throw new Error(`Unknown protocol preset: ${id}`);
  return preset;
}

export function formatSeconds(ms: number): string {
  return String(ms / 1000).replace('.', ',');
}