export type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'recovery' | 'prepare' | 'complete';

export type SessionConfig = {
  rounds: number;
  breathsPerRound: number;
  pace: 'slow' | 'standard' | 'fast';
  inhaleMs: number;
  exhaleMs: number;
  recoveryMs: number;
};

export type SessionCheckIn = {
  /** Perceived calm after practice: 1 (tense) to 5 (very calm). */
  calm: number;
  /** Perceived energy after practice: 1 (drained) to 5 (energized). */
  energy: number;
  /** Trimmed optional free-form note, omitted when blank. */
  note?: string;
  /** When the user recorded the check-in. */
  recordedAt: number;
};

export type CompletedSessionRecord = {
  id: string;
  startedAt: number;
  completedAt: number;
  durationMs: number;
  config: SessionConfig;
  rounds: {
    roundNumber: number;
    durationMs: number;
    /** Retained exhale hold for the round. Absent on legacy records. */
    holdDurationMs?: number;
  }[];
  /** Optional post-session check-in. Absent on legacy records or skipped check-ins. */
  checkIn?: SessionCheckIn;
};

export type SessionState = {
  status: 'idle' | 'running' | 'paused' | 'complete';
  currentRound: number;
  totalRounds: number;
  currentBreath: number;
  breathsCompleted: number;
  currentPhase: BreathPhase;
  phaseProgress: number; // 0-1
  phaseRemainingMs: number;
  phaseElapsedMs: number;
  sessionElapsedMs: number;
  roundsCompleted: number;
  roundDurationsMs: number[];
  roundHoldDurationsMs: number[];
  startedAt: number | null;
};

export type BreathingSessionControls = {
  start: () => void;
  pause: () => void;
  resume: () => void;
  completeHold: () => void;
  stop: () => void;
  reset: () => void;
};

export type UseBreathingSessionReturn = SessionState & BreathingSessionControls;
export type OnSessionCompleted = (session: CompletedSessionRecord) => void;

export const PHASE_LABELS: Record<BreathPhase, string> = {
  prepare: 'Підготовка',
  inhale: 'Вдих',
  hold: 'Затримка на видиху',
  exhale: 'Видих',
  recovery: 'Відновлювальний вдих',
  complete: 'Завершено',
};

export const PHASE_DESCRIPTIONS: Record<BreathPhase, string> = {
  prepare: 'Займи зручне положення.',
  inhale: 'Зроби глибокий активний вдих.',
  hold: 'Затримка на видиху. Заверши, коли захочеш вдихнути.',
  exhale: 'Пасивний неповний видих — близько 75% об’єму вдиху.',
  recovery:
    'Глибокий вдих, затримай на 15 секунд і м’яко стисни м’язи тазового дна та преса.',
  complete: 'Повернись до звичного, спокійного дихання.',
};