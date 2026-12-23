import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import MethodScreen from '../../app/method';

const mockBack = jest.fn();
const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    back: mockBack,
    push: mockPush,
  }),
}));

async function renderMethod() {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <MethodScreen />
    </SafeAreaProvider>,
  );
}

describe('MethodScreen', () => {
  beforeEach(() => {
    mockBack.mockClear();
    mockPush.mockClear();
  });

  it('renders the long-form report sections and safety framing', async () => {
    const screen = await renderMethod();

    expect(screen.getByText('Що відбувається в організмі')).toBeTruthy();
    expect(screen.getByText('Чотири етапи практики')).toBeTruthy();
    expect(screen.getByText('Як це працює поетапно')).toBeTruthy();
    expect(screen.getByText('Перед медитацією')).toBeTruthy();
    expect(screen.getByText('Практичні орієнтири')).toBeTruthy();
    expect(screen.getByText('Безпека та межі')).toBeTruthy();
    expect(screen.getByText('Відновлення — 15 секунд')).toBeTruthy();
    expect(screen.getByText('Під час затримки на видиху')).toBeTruthy();
    expect(
      screen.getByText(/м’яко стисни м’язи тазового дна та преса/i),
    ).toBeTruthy();
    expect(screen.getByText(/не медична порада й не лікування/i)).toBeTruthy();
  });

  it('navigates back or to safety rules', async () => {
    const screen = await renderMethod();

    await fireEvent.press(screen.getByText('Зрозуміло'));
    expect(mockBack).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByText('Правила безпеки'));
    expect(mockPush).toHaveBeenCalledWith('/safety');

    await fireEvent.press(screen.getByLabelText('Назад'));
    expect(mockBack).toHaveBeenCalledTimes(2);
  });
});
