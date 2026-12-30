import { describe, expect, it } from 'vitest';
import { cleanJobUrl, jobKey } from '@shared/job';
import { boardFor } from '../../src/main/jobs/boards';
import { htmlToText } from '../../src/main/jobs/html-text';
import { isPrivateAddress } from '../../src/main/jobs/private-address';
import { within } from '../speed';

describe('cleanJobUrl', () => {
  it.each([
    ['https://example.com/jobs/1', 'https://example.com/jobs/1'],
    ['  example.com/jobs/1 ', 'https://example.com/jobs/1'],
    ['http://example.com/a', 'http://example.com/a'],
    ['example.com:8080/jobs/1', 'https://example.com:8080/jobs/1'],
    ['localhost:3000/job', 'https://localhost:3000/job'],
  ])('accepts %j', (input, url) => expect(cleanJobUrl(input)).toBe(url));
  it.each(['', 'nurse', 'file:///etc/passwd', 'javascript:alert(1)', 'https://me:pw@example.com/'])(
    'refuses %j',
    (input) => expect(cleanJobUrl(input)).toBeNull(),
  );
});

describe('jobKey', () => {
  it('sees through tracking, anchors and spelling of the same address', () => {
    const key = jobKey('https://www.example.com/jobs/1/?utm_source=x&gh_src=abc#apply');
    expect(key).toBe(jobKey('http://example.com/jobs/1'));
  });
  it('keeps what makes a job a different one', () => {
    expect(jobKey('https://example.com/?gh_jid=1')).not.toBe(
      jobKey('https://example.com/?gh_jid=2'),
    );
  });
});

describe('isPrivateAddress', () => {
  it.each([
    'localhost',
    'printer.local',
    'a.localhost',
    '127.0.0.1',
    '10.1.2.3',
    '172.16.0.1',
    '192.168.1.1',
    '169.254.169.254',
    '100.64.0.1',
    '0.0.0.0',
    '[::1]',
    '::1',
    'fe80::1',
    'fd00::1',
    '::ffff:192.168.1.1',
    '[::ffff:c0a8:101]',
    '::127.0.0.1',
    '64:ff9b::192.168.1.1',
    '64:ff9b:1::1',
    '2002:c0a8:101::1',
    'fec0::1',
    'fe80::1%en0',
    'intranet',
    'router.home',
  ])('is true for %s', (host) => expect(isPrivateAddress(host)).toBe(true));
  it.each([
    'example.com',
    '8.8.8.8',
    '172.32.0.1',
    '2606:4700::1111',
    '64:ff9b::8.8.8.8',
    '2002:808:808::1',
    'localhost.example.com',
  ])('is false for %s', (host) => expect(isPrivateAddress(host)).toBe(false));
});

describe('htmlToText', () => {
  it('keeps lines, bullets and characters, and drops code', () => {
    const html =
      '<style>p{}</style><h2>About&nbsp;us</h2><p>Nurses &amp; carers<br>wanted &#8212; now</p><ul><li><p>Night shifts</p></li><li>3+ years</li></ul><script>alert(1)</script>';
    expect(htmlToText(html)).toBe(
      'About us\n\nNurses & carers\nwanted — now\n- Night shifts\n- 3+ years',
    );
  });
  it('is not confused by letters that grow when made small', () => {
    expect(htmlToText('İİİİ<script>x</script><p>Nurse</p>')).toBe('İİİİ\n\nNurse');
  });
  it('stays fast on broken markup', () => {
    const begin = performance.now();
    htmlToText('<script '.repeat(50_000));
    htmlToText('<'.repeat(200_000));
    htmlToText('<p>'.repeat(100_000));
    htmlToText('<script></script>'.repeat(50_000));
    htmlToText('\n-'.repeat(200_000));
    expect(performance.now() - begin).toBeLessThan(within(1_000));
  });
});

describe('boardFor', () => {
  const read = (url: string, json: unknown) => {
    const board = boardFor(url);
    return { url: board?.url, job: board?.read(json) };
  };
  it('reads Greenhouse', () => {
    const json = {
      title: 'Charge Nurse',
      company_name: 'Peachtree Valley',
      location: { name: 'Atlanta, GA' },
      content: '&lt;p&gt;Lead the &amp;amp; team&lt;/p&gt;',
    };
    for (const host of ['boards', 'job-boards', 'job-boards.eu']) {
      expect(read(`https://${host}.greenhouse.io/peachtree/jobs/42?gh_src=1`, json)).toEqual({
        url: 'https://boards-api.greenhouse.io/v1/boards/peachtree/jobs/42',
        job: {
          title: 'Charge Nurse',
          company: 'Peachtree Valley',
          location: 'Atlanta, GA',
          employmentType: '',
          text: 'Lead the & team',
        },
      });
    }
  });
  it('reads Lever', () => {
    const id = 'ad208490-4052-4f91-a57e-433f2d1e484b';
    const json = {
      text: 'Backend Developer',
      categories: { location: 'Austin', commitment: 'Full-time' },
      description: '<p>About</p>',
      lists: [{ text: 'You have', content: '<li>Go</li><li>SQL</li>' }],
      additional: '<p>Benefits</p>',
    };
    expect(read(`https://jobs.lever.co/lantern/${id}/apply`, json)).toEqual({
      url: `https://api.lever.co/v0/postings/lantern/${id}`,
      job: {
        title: 'Backend Developer',
        company: '',
        location: 'Austin',
        employmentType: 'Full-time',
        text: 'About\n\nYou have\n- Go\n- SQL\n\nBenefits',
      },
    });
    expect(boardFor(`https://jobs.eu.lever.co/lantern/${id}`)!.url).toContain('api.eu.lever.co');
  });
  it('reads Ashby, and finds the job in the list', () => {
    const id = '7458d4e9-da2e-47bd-98cb-adfda43d42b2';
    const other = {
      id: 'x',
      title: 'Other',
      location: '',
      employmentType: '',
      descriptionHtml: '',
    };
    const job = {
      ...other,
      id,
      title: 'Teacher',
      location: 'Madrid',
      descriptionHtml: '<p>Hi</p>',
    };
    const { url, job: found } = read(`https://jobs.ashbyhq.com/My%20School/${id}`, {
      jobs: [other, job],
    });
    expect(url).toBe('https://api.ashbyhq.com/posting-api/job-board/My%20School');
    expect(found).toMatchObject({ title: 'Teacher', location: 'Madrid', text: 'Hi' });
    expect(boardFor(`https://jobs.ashbyhq.com/School/${id}`)!.read({ jobs: [other] })).toBeNull();
  });
  it('reads Workday', () => {
    const json = {
      jobPostingInfo: {
        title: 'Analyst',
        location: 'Oslo',
        timeType: 'Full time',
        jobDescription: '<p>Numbers</p>',
      },
      hiringOrganization: { name: 'Fjord AS' },
    };
    const page = 'https://fjord.wd3.myworkdayjobs.com';
    const path = '/job/Oslo/Analyst_R1';
    for (const language of ['', '/en-US']) {
      expect(read(`${page}${language}/Careers${path}`, json)).toEqual({
        url: `${page}/wday/cxs/fjord/Careers${path}`,
        job: {
          title: 'Analyst',
          company: 'Fjord AS',
          location: 'Oslo',
          employmentType: 'Full time',
          text: 'Numbers',
        },
      });
    }
  });
  it('gives up on answers it does not know, and on other sites', () => {
    expect(boardFor('https://boards.greenhouse.io/a/jobs/1')!.read({ error: 'x' })).toBeNull();
    for (const url of [
      'https://example.com/jobs/1',
      'https://boards.greenhouse.io/a',
      'https://boards.greenhouse.io.evil.example/a/jobs/1',
    ]) {
      expect(boardFor(url)).toBeNull();
    }
  });
});

describe('a "<" that is not a tag', () => {
  it.each([
    ['GPA < 3.0 is fine. Nursing license needed.', 'GPA < 3.0 is fine. Nursing license needed.'],
    ['<2 years of experience is fine', '<2 years of experience is fine'],
    ['<p>Lift < 20 kg</p><p>RN license</p>', 'Lift < 20 kg\n\nRN license'],
    ['Pay <negotiable', 'Pay <negotiable'],
  ])('stays in %s', (html, text) => {
    expect(htmlToText(html)).toBe(text);
  });
});
