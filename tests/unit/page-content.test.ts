import { describe, expect, it } from 'vitest';
import { judgePage } from '../../src/main/jobs/page-content';

const long = 'We look for a nurse who cares for patients on the night shift. '.repeat(8);
const raw = { status: 200, title: 'Nurse', data: [], article: '', body: '' };
const posting = {
  '@context': 'https://schema.org',
  '@type': 'JobPosting',
  title: 'Night &amp; Day Nurse',
  hiringOrganization: { '@type': 'Organization', name: 'Peachtree Valley' },
  jobLocation: [{ address: { addressLocality: 'Atlanta', addressRegion: 'GA' } }],
  employmentType: ['FULL_TIME', 'PART_TIME'],
  description: `<p>${long}</p><ul><li>RN license</li></ul>`,
};

describe('judgePage', () => {
  it.each([
    ['alone', posting],
    ['in a list', [{ '@type': 'WebSite' }, posting]],
    ['in a graph', { '@graph': [posting] }],
    ['with two types', { ...posting, '@type': ['Thing', 'JobPosting'] }],
  ])('uses what the page says for machines: %s', (_, data) => {
    const result = judgePage({ ...raw, body: 'menu', data: ['{broken', JSON.stringify(data)] });
    expect(result).toMatchObject({
      ok: true,
      page: {
        title: 'Night & Day Nurse',
        company: 'Peachtree Valley',
        location: 'Atlanta, GA',
        employmentType: 'FULL_TIME, PART_TIME',
      },
    });
    expect(result.ok && result.page.text).toContain('- RN license');
  });
  it('uses the main part of the page, without menus', () => {
    const result = judgePage({ ...raw, article: `<p>${long}</p>`, body: `Menu Login ${long}` });
    expect(result).toMatchObject({ ok: true, page: { title: '', text: long.trim() } });
  });
  it('uses the whole page when the main part is only a piece of it', () => {
    const result = judgePage({ ...raw, article: `<p>${long}</p>`, body: long.repeat(10) });
    expect(result.ok && result.page.text.length).toBeGreaterThan(4_000);
  });
  it.each([
    [{ status: 404 }, 'not_found'],
    [{ status: 410 }, 'not_found'],
    [{ status: 403 }, 'blocked'],
    [{ status: 429 }, 'blocked'],
    [{ status: 503 }, 'unreachable'],
    [{ title: 'Just a moment...', body: long.slice(0, 250) }, 'blocked'],
    [{ body: 'Please verify you are a human. '.repeat(9) }, 'blocked'],
    [{ body: 'Loading' }, 'empty'],
  ] as const)('explains %j', (page, problem) => {
    expect(judgePage({ ...raw, ...page })).toEqual({ ok: false, problem });
  });
  it('believes the text over the status when there is a posting', () => {
    const data = [JSON.stringify(posting)];
    expect(judgePage({ ...raw, status: 403, data }).ok).toBe(true);
  });
});
