import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import GuideScreen from '../../app/guide';

const mockBack = jest.fn();
const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    back: mockBack,
    push: mockPush,
  }),
}));

async function renderGuide() {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <GuideScreen />
    </SafeAreaProvider>,
  );
}

describe('GuideScreen', () => {
  beforeEach(() => {
    mockBack.mockClear();
    mockPush.mockClear();
  });

  it('describes the real timer mechanics and open-ended hold', async () => {
    const screen = await renderGuide();

    expect(screen.getByText('Як проходить практика')).toBeTruthy();
    expect(screen.getByText('Підготовка — 5 секунд')).toBeTruthy();
    expect(screen.getByText('Цикли дихання — 30 або 40')).toBeTruthy();
    expect(screen.getByText('Затримка на видиху')).toBeTruthy();
    expect(screen.getByText('Відновлення — 15 секунд')).toBeTruthy();
    expect(
      screen.getByText(/Таймер рахує час у гору без обмеження/),
    ).toBeTruthy();
    expect(
      screen.getByText(/м’яко стисни м’язи тазового дна та преса/),
    ).toBeTruthy();
    expect(screen.getByText(/не враховує затримки на видиху/)).toBeTruthy();
  });

  it('navigates back or to safety rules', async () => {
    const screen = await renderGuide();

    await fireEvent.press(screen.getByText('Зрозуміло'));
    expect(mockBack).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByText('Правила безпеки'));
    expect(mockPush).toHaveBeenCalledWith('/safety');

    await fireEvent.press(screen.getByLabelText('Назад'));
    expect(mockBack).toHaveBeenCalledTimes(2);
  });

  it('links to the long-form method report', async () => {
    const screen = await renderGuide();

    expect(screen.getByText('Що відбувається в організмі')).toBeTruthy();
    await fireEvent.press(
      screen.getByLabelText('Що відбувається в організмі — читати доповідь'),
    );
    expect(mockPush).toHaveBeenCalledWith('/method');
  });
});
