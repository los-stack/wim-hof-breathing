export type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'recovery' | 'prepare' | 'complete';

export type BreathPhaseConfig = {
  phase: BreathPhase;
  label: string;
  description: string;
  durationMs: number;
  color: string;
  hapticType?: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';
};

export type Round = {
  index: number;
  inhaleMs: number;
  exhaleMs: number;
  holdMs: number;
  recoveryMs: number;
};

export type SessionConfig = {
  rounds: number;
  pace: 'slow' | 'standard' | 'fast';
  inhaleMs: number;
  exhaleMs: number;
  // Wim Hof typical hold times per round
  holdBaseMs: number;
  recoveryMs: number;
};

export type SessionState = {
  status: 'idle' | 'prepare' | 'running' | 'paused' | 'complete';
  currentRound: number;
  totalRounds: number;
  currentPhase: BreathPhase;
  phaseProgress: number; // 0-1
  phaseRemainingMs: number;
  sessionElapsedMs: number;
  roundsCompleted: Round[];
  startedAt: number | null;
};

export type BreathingSessionControls = {
  start: () => void;
  pause: () => void;
  resume: () => void;
  skipPhase: () => void;
  stop: () => void;
  reset: () => void;
};

export type UseBreathingSessionReturn = SessionState & BreathingSessionControls;

// Phase order for each round
export const BREATH_PHASES: BreathPhase[] = ['inhale', 'hold', 'exhale', 'recovery'];

export const PHASE_LABELS: Record<BreathPhase, string> = {
  prepare: 'Підготовка',
  inhale: 'Вдих',
  hold: 'Затримка',
  exhale: 'Видих',
  recovery: 'Відновлення',
  complete: 'Завершено',
};

export const PHASE_DESCRIPTIONS: Record<BreathPhase, string> = {
  prepare: 'Знайди зручну позицію, розслабся',
  inhale: 'Глибоко вдихни через ніс',
  hold: 'Зупини дихання, не напружуйся',
  exhale: 'Сповільено видихни через рот',
  recovery: 'Зроби повний вдих і затримай на 15с',
  complete: 'Сесія завершена. Чудова робота!',
};