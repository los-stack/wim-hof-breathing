export type SafetyRule = {
  id: string;
  title: string;
  description: string;
};

export const SAFETY_RULES: SafetyRule[] = [
  {
    id: 'posture',
    title: 'Лише сидячи або лежачи',
    description:
      'Обери спокійне місце, де можна повністю розслабитися й не впасти.',
  },
  {
    id: 'driving',
    title: 'Ніколи за кермом',
    description:
      'Не практикуй під час руху, за кермом чи поруч із працюючою технікою.',
  },
  {
    id: 'water',
    title: 'Ніколи у воді',
    description:
      'Не дихай так у ванні, басейні чи відкритій воді: можливе запаморочення та втрата свідомості.',
  },
  {
    id: 'body',
    title: 'Слухай своє тіло',
    description:
      'За запаморочення, болю чи дискомфорту зупинись і дихай у звичайному ритмі.',
  },
];