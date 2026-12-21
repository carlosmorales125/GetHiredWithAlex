// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import type { TailoredResume } from '@shared/application';
import { diffDocuments } from '@shared/document-edits';
import { emptyResume } from '@shared/resume';
import { startI18n } from '../../src/renderer/src/i18n';

vi.mock('@/lib/appearance', () => ({ useAppearance: () => ({ language: 'en' }) }));

const { Changes } = await import('../../src/renderer/src/components/applications/changes');

beforeAll(() => startI18n('en'));
afterEach(cleanup);

const resume = (summary: string, highlights: string[]): TailoredResume => {
  const { basics, ...sections } = emptyResume();
  return {
    ...sections,
    label: basics.label,
    summary,
    work: [{ company: 'Acme', position: 'Engineer', location: '', start: '', end: '', highlights }],
  };
};

it('names each part once, counts bullets, and labels removed text', () => {
  const before = resume('Backend developer.', ['Built APIs.', 'Ran on-call.', 'Wrote docs.']);
  const after = resume('Developer.', ['Built fast APIs.', 'Ran on-call.']);
  const changes = diffDocuments('resume', before, after);
  render(<Changes changes={changes} doc={after} />);
  const heading = screen.getByRole('heading', { level: 3 });
  expect(heading.textContent).toBe('Alex changed: Summary and 2 bullets under \u2068Acme\u2069');
  const removed = screen.getByText('Wrote docs.');
  expect(removed.tagName).toBe('DEL');
  expect(removed.getAttribute('dir')).toBe('auto');
  expect(removed.previousElementSibling?.textContent).toBe('Removed:');
  expect(screen.getByText('Built fast APIs.').getAttribute('dir')).toBe('auto');
});

it('shows nothing without changes', () => {
  const same = resume('Developer.', []);
  render(<Changes changes={diffDocuments('resume', same, same)} doc={same} />);
  expect(screen.queryByRole('heading')).toBeNull();
});
