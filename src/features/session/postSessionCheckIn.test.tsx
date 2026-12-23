import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';

import { PostSessionCheckIn } from '../../components/player/PostSessionCheckIn';
import type { SessionCheckIn } from '@/types/session';

type Props = {
  status: 'idle' | 'saving' | 'saved' | 'error';
  historyStatus: 'idle' | 'saving' | 'saved' | 'error';
  error: string | null;
  onSave: (checkIn: SessionCheckIn) => void;
  onRetry: () => void;
};

type Overrides = Partial<
  Pick<Props, 'status' | 'historyStatus' | 'error' | 'onRetry'>
>;

async function renderCheckIn(overrides: Overrides = {}) {
  const onSave = jest.fn<Props['onSave']>();
  const onRetry = overrides.onRetry ?? jest.fn<Props['onRetry']>();
  const props: Props = {
    status: 'idle',
    historyStatus: 'saved',
    error: null,
    ...overrides,
    onSave,
    onRetry,
  };
  const screen = await render(<PostSessionCheckIn {...props} />);
  return {
    ...screen,
    onSave,
    onRetry,
    rerenderWith: (next: Partial<Props>) =>
      screen.rerender(<PostSessionCheckIn {...props} {...next} />),
  };
}

describe('PostSessionCheckIn', () => {
  it('requires both ratings and trims the optional note before saving', async () => {
    const { getByLabelText, getByTestId, getByText, onSave, rerenderWith } =
      await renderCheckIn();

    await fireEvent.press(getByTestId('checkin-save'));
    expect(onSave).not.toHaveBeenCalled();

    await fireEvent.press(getByLabelText('Спокій 4 з 5 — Спокійно'));
    await fireEvent.press(getByTestId('checkin-save'));
    expect(onSave).not.toHaveBeenCalled();

    await fireEvent.press(getByLabelText('Енергія 3 з 5 — Звичайно'));
    await fireEvent.changeText(
      getByTestId('checkin-note'),
      '  Тепло в долонях  ',
    );
    await fireEvent.press(getByTestId('checkin-save'));

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith({
      calm: 4,
      energy: 3,
      note: 'Тепло в долонях',
      recordedAt: expect.any(Number),
    });

    await rerenderWith({ status: 'saved' });
    expect(getByText('Самопочуття збережено')).toBeTruthy();
    expect(getByText('Спокій 4 з 5 · Енергія 3 з 5')).toBeTruthy();
    expect(getByText('«Тепло в долонях»')).toBeTruthy();
    expect(getByTestId('checkin-edit')).toBeTruthy();
  });

  it('omits a blank note and shows the saved summary with an edit action', async () => {
    const {
      getByTestId,
      getByLabelText,
      getByText,
      queryByText,
      onSave,
      rerenderWith,
    } = await renderCheckIn();

    await fireEvent.press(getByTestId('checkin-calm-5'));
    await fireEvent.press(getByTestId('checkin-energy-2'));
    await fireEvent.changeText(getByTestId('checkin-note'), '   ');
    await fireEvent.press(getByTestId('checkin-save'));

    expect(onSave).toHaveBeenCalledWith({
      calm: 5,
      energy: 2,
      recordedAt: expect.any(Number),
    });
    expect('note' in (onSave.mock.calls[0][0] as object)).toBe(false);

    await rerenderWith({ status: 'saved' });
    expect(getByText('Самопочуття збережено')).toBeTruthy();
    expect(queryByText('«   »')).toBeNull();

    await fireEvent.press(getByLabelText('Змінити оцінку самопочуття'));
    expect(getByTestId('checkin-save')).toBeTruthy();
    expect(
      getByTestId('checkin-calm-5').props.accessibilityState,
    ).toMatchObject({
      selected: true,
    });
  });

  it('waits for the session record to be saved before allowing check-in storage', async () => {
    const { getByText, getByLabelText, getByTestId, onSave, rerenderWith } =
      await renderCheckIn({ historyStatus: 'saving' });

    expect(
      getByText('Самопочуття можна буде зберегти після запису сесії.'),
    ).toBeTruthy();
    await fireEvent.press(getByLabelText('Спокій 4 з 5 — Спокійно'));
    await fireEvent.press(getByLabelText('Енергія 4 з 5 — Бадьоро'));
    await fireEvent.press(getByTestId('checkin-save'));
    expect(onSave).not.toHaveBeenCalled();

    await rerenderWith({ historyStatus: 'saved' });
    await fireEvent.press(getByTestId('checkin-save'));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('explains that check-in waits for a failed session save', async () => {
    const { getByText } = await renderCheckIn({ historyStatus: 'error' });

    expect(
      getByText('Історію сесії не збережено — спочатку повтори збереження вище.'),
    ).toBeTruthy();
  });

  it('shows a check-in error with a working retry action and disables inputs while saving', async () => {
    const onRetry = jest.fn();
    const { getByText, getByLabelText, rerenderWith } = await renderCheckIn({
      status: 'error',
      error: 'Сховище недоступне.',
      onRetry,
    });

    expect(getByText('Не вдалося зберегти самопочуття')).toBeTruthy();
    expect(getByText('Сховище недоступне.')).toBeTruthy();
    await fireEvent.press(getByLabelText('Повторити збереження самопочуття'));
    expect(onRetry).toHaveBeenCalledTimes(1);

    await rerenderWith({ status: 'saving', error: null });
    expect(
      getByLabelText('Спокій 3 з 5 — Звичайно').props.accessibilityState,
    ).toMatchObject({ disabled: true });
    expect(getByText('Зберігаємо самопочуття…')).toBeTruthy();
  });
});
