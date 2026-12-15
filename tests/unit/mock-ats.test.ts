import { describe, expect, it } from 'vitest';
import { startMockAts } from '../fixtures/mock-ats';

describe('the mock job site', () => {
  it('records each step and any submit', async () => {
    const site = await startMockAts();
    try {
      const posting = await (await fetch(`${site.url}/jobs/1`)).text();
      expect(posting).toContain('Apply for this job');
      const first = await (await fetch(`${site.url}/jobs/1/apply/0`)).text();
      expect(first).toContain('First Name *');
      expect(first).toContain('type="file" name="resume"');

      const form = new FormData();
      form.set('first', 'Maya');
      form.set('resume', new Blob(['%PDF']), 'resume.pdf');
      const second = await (
        await fetch(`${site.url}/jobs/1/apply/1`, { method: 'POST', body: form })
      ).text();
      expect(second).toContain('Why do you want to work at Acme?');
      expect(site.state.steps[0]).toEqual({ first: 'Maya', resume: 'resume.pdf' });
      expect(site.state.submitted).toBe(false);

      await fetch(`${site.url}/jobs/1/apply/3`, { method: 'POST', body: new FormData() });
      expect(site.state.submitted).toBe(true);
    } finally {
      await site.close();
    }
  });
});
