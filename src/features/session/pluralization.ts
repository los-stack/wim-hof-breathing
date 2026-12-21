export function getRoundLabel(count: number): string {
  const lastTwoDigits = count % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return 'раундів';

  const lastDigit = count % 10;
  if (lastDigit === 1) return 'раунд';
  if (lastDigit >= 2 && lastDigit <= 4) return 'раунди';
  return 'раундів';
}

export function getDayLabel(count: number): string {
  const lastTwoDigits = count % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return 'днів';

  const lastDigit = count % 10;
  if (lastDigit === 1) return 'день';
  if (lastDigit >= 2 && lastDigit <= 4) return 'дні';
  return 'днів';
}
