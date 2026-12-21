// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { startI18n } from '../../src/renderer/src/i18n';
import type { EditsView } from '../../src/renderer/src/components/applications/review';

vi.mock('@/lib/appearance', () => ({ useAppearance: () => ({ language: 'en' }) }));

const { EditChanges } = await import('../../src/renderer/src/components/applications/review');

beforeAll(() => startI18n('en'));
afterEach(cleanup);

function edits(more: Partial<EditsView> = {}): EditsView {
  return {
    shown: [],
    undo: vi.fn(() => Promise.resolve()),
    redo: vi.fn(() => Promise.resolve()),
    undoLast: vi.fn(() => false),
    redoLast: vi.fn(() => false),
    ...more,
  };
}
const both: EditsView['shown'] = [
  { kind: 'resume', edited: true, redoable: false, changes: [], doc: undefined },
  { kind: 'letter', edited: true, redoable: true, changes: [], doc: undefined },
];
const press = (shiftKey = false) => {
  const event = new KeyboardEvent('keydown', {
    key: 'z',
    metaKey: true,
    shiftKey,
    cancelable: true,
  });
  window.dispatchEvent(event);
  return event;
};

it('names each Undo and Redo by its document', () => {
  render(<EditChanges edits={edits({ shown: both })} />);
  for (const name of [
    'Undo in resume',
    'Undo in cover letter',
    'Redo in resume',
    'Redo in cover letter',
  ])
    expect(screen.getByRole('button', { name })).toBeTruthy();
  // The visible label stays in the name.
  expect(screen.getByRole('button', { name: 'Undo in resume' }).textContent).toBe('Undo');
});

it('leaves Cmd/Ctrl+Z to the page when there is nothing to undo or redo', () => {
  const view = edits({ shown: both });
  render(<EditChanges edits={view} />);
  expect(press().defaultPrevented).toBe(false);
  expect(press(true).defaultPrevented).toBe(false);
  expect(view.undoLast).toHaveBeenCalledOnce();
  expect(view.redoLast).toHaveBeenCalledOnce();
});

it('takes Cmd/Ctrl+Z when there is something to undo', () => {
  const view = edits({ shown: both, undoLast: vi.fn(() => true), redoLast: vi.fn(() => true) });
  render(<EditChanges edits={view} />);
  expect(press().defaultPrevented).toBe(true);
  expect(press(true).defaultPrevented).toBe(true);
});
