import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';

const page = (title: string, body: string) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title></head><body>` +
  `<header><nav><a href="/">Acme careers</a> <a href="/jobs">All jobs</a></nav></header>` +
  `<main>${body}</main><footer><a href="/privacy">Privacy</a></footer></body></html>`;

const select = (name: string, label: string, options: string[], required = false) =>
  `<label>${label} <select name="${name}"${required ? ' required' : ''}><option value="">Select…</option>${options
    .map((option) => `<option>${option}</option>`)
    .join('')}</select></label>`;
const radios = (name: string, legend: string, options: string[]) =>
  `<fieldset><legend>${legend}</legend>${options
    .map(
      (option) => `<label><input type="radio" name="${name}" value="${option}"> ${option}</label>`,
    )
    .join('')}</fieldset>`;
const text = (name: string, label: string, type = 'text', required = false) =>
  `<label>${label} <input type="${type}" name="${name}"${required ? ' required' : ''}></label>`;
const area = (name: string, label: string) =>
  `<label>${label} <textarea name="${name}"></textarea></label>`;
const file = (name: string, label: string) =>
  `<label>${label} <input type="file" name="${name}"></label>`;

const yesNo = ['Yes', 'No'];
const STEPS = [
  {
    title: 'Your information',
    fields: [
      text('first', 'First Name *', 'text', true),
      text('last', 'Last Name *', 'text', true),
      text('email', 'Email *', 'email', true),
      text('phone', 'Phone', 'tel'),
      text('street', 'Address Line 1'),
      text('city', 'City'),
      select('state', 'State', ['California', 'Georgia', 'Texas']),
      text('zip', 'Zip Code'),
      select('country', 'Country', ['Canada', 'United States']),
      text('linkedin', 'LinkedIn Profile', 'url'),
      file('resume', 'Resume/CV'),
      file('cover_letter', 'Cover Letter'),
    ],
    next: 'Next',
  },
  {
    title: 'Experience and eligibility',
    fields: [
      text('company', 'Current Company'),
      text('school', 'School'),
      select('degree', 'Degree', ["Associate's", "Bachelor's", "Master's"]),
      radios('authorized', 'Are you legally authorized to work in the United States?', yesNo),
      select(
        'sponsorship',
        'Will you now or in the future require sponsorship for employment visa status (e.g., H-1B visa status)?',
        yesNo,
      ),
      radios('adult', 'Are you at least 18 years of age?', yesNo),
      text('years', 'How many years of experience do you have?', 'number'),
      text('heard', 'How did you hear about us?'),
      area('why', 'Why do you want to work at Acme?'),
      area('project', 'Tell us about a project you are proud of.'),
    ],
    next: 'Save and continue',
  },
  {
    title: 'Voluntary self-identification',
    fields: [
      select('gender', 'Gender', ['Female', 'Male', 'Non-binary', 'Decline to self-identify']),
      select('veteran', 'Veteran Status', [
        'I identify as one or more of the classifications of protected veteran',
        'I am not a protected veteran',
        'I prefer not to answer',
      ]),
    ],
    next: 'Submit application',
  },
];

/** An Indian employer's one-page form: ID numbers and sensitive questions next to the usual ones. */
const INDIAN_FIELDS = [
  text('name', 'Full name *', 'text', true),
  text('email', 'Email *', 'email', true),
  text('mobile', 'Mobile number', 'tel'),
  text('street', 'Address line'),
  text('locality', 'Locality'),
  text('city', 'City'),
  select('state', 'State', ['Karnataka', 'Maharashtra', 'Tamil Nadu', 'Telangana']),
  text('pin', 'PIN code'),
  text('aadhaar', 'Aadhaar number'),
  text('pan', 'PAN'),
  select('category', 'Category', ['General', 'OBC', 'SC', 'ST', 'EWS']),
  text('father', "Father's name"),
  text('dob', 'Date of birth', 'date'),
  select('gender', 'Gender', ['Female', 'Male', 'Other']),
  text('ctc', 'Current CTC *', 'text', true),
  text('notice', 'Notice period'),
];

/** Reads a form post: plain fields as they are, and only the names of uploaded files. */
async function readForm(request: IncomingMessage): Promise<Record<string, string>> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  const body = Buffer.concat(chunks).toString('latin1');
  const type = request.headers['content-type'] ?? '';
  const boundary = /boundary=(.+)$/.exec(type)?.[1];
  if (!boundary) return Object.fromEntries(new URLSearchParams(body));
  const values: Record<string, string> = {};
  for (const part of body.split(`--${boundary}`)) {
    const name = /name="([^"]+)"/.exec(part)?.[1];
    if (!name) continue;
    const filename = /filename="([^"]*)"/.exec(part)?.[1];
    const value = part.split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/\r\n$/, '');
    values[name] =
      filename === undefined ? Buffer.from(value, 'latin1').toString('utf8') : filename;
  }
  return values;
}

/**
 * A job site with a three-step application form, like those of Greenhouse or Workday, for the
 * browser agent's tests. Its final "Submit application" records the click: tests check it never
 * happens.
 */
export async function startMockAts() {
  const state = {
    /** What each step sent, in order. */
    steps: [] as Record<string, string>[],
    /** Set when anything submitted the application. */
    submitted: false,
    /** Every path asked for. */
    hits: [] as string[],
    /** The Indian form as it is in the browser now, sent by the page as it changes. */
    indian: {} as Record<string, string>,
  };
  const send = (response: ServerResponse, html: string, status = 200) => {
    response.writeHead(status, { 'content-type': 'text/html; charset=utf-8' });
    response.end(html);
  };
  const stepPage = (index: number) => {
    const step = STEPS[index]!;
    return page(
      `${step.title} – Acme`,
      `<h1>Senior Engineer</h1><p>Step ${index + 1} of ${STEPS.length}: ${step.title}</p>` +
        `<form method="post" enctype="multipart/form-data" action="/jobs/1/apply/${index + 1}">${step.fields.join(
          '',
        )}<button type="submit">${step.next}</button></form>`,
    );
  };

  const server = createServer((request, response) => {
    const path = new URL(request.url ?? '/', 'http://x').pathname;
    state.hits.push(`${request.method} ${path}`);
    void (async () => {
      if (path === '/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme',
            '<h1>Senior Engineer</h1><p>Acme, Atlanta, GA. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you will do</h2><ul><li>Design and run the services that plan freight routes for thousands of trucks every day.</li>' +
              '<li>Work with dispatchers and product managers to make planning faster and more reliable.</li>' +
              '<li>Review code, mentor engineers and improve how the team ships software.</li></ul>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li>' +
              '<li>Clear writing and a habit of measuring what you change.</li></ul>' +
              '<a href="/jobs/1/apply/0">Apply for this job</a>',
          ),
        );
      }
      const step = /^\/jobs\/1\/apply\/(\d)$/.exec(path);
      if (step) {
        const index = Number(step[1]);
        if (request.method === 'POST') {
          state.steps[index - 1] = await readForm(request);
          if (index >= STEPS.length) {
            state.submitted = true;
            return send(response, page('Thank you', '<h1>Application sent</h1>'));
          }
        }
        if (index >= STEPS.length)
          return send(response, page('Not found', '<h1>Not found</h1>'), 404);
        return send(response, stepPage(index));
      }
      if (path === '/in/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme India',
            '<h1>Senior Engineer</h1><p>Acme India, Pune. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/in/apply">Apply for this job</a>',
          ),
        );
      }
      if (path === '/in/apply') {
        if (request.method === 'POST') {
          state.submitted = true;
          return send(response, page('Thank you', '<h1>Application sent</h1>'));
        }
        // The page reports what its fields hold, so tests see what was typed and what wasn't.
        const report =
          '<script>const form = document.querySelector("form");' +
          'const report = () => fetch("/in/state", { method: "POST", body: new URLSearchParams(new FormData(form)) });' +
          'form.addEventListener("input", report); form.addEventListener("change", report);</script>';
        return send(
          response,
          page(
            'Apply – Acme India',
            '<h1>Senior Engineer</h1>' +
              `<form method="post" action="/in/apply">${INDIAN_FIELDS.join('')}<button type="submit">Submit</button></form>` +
              report,
          ),
        );
      }
      if (path === '/in/state' && request.method === 'POST') {
        state.indian = await readForm(request);
        response.writeHead(204);
        return response.end();
      }
      if (path === '/login') {
        return send(
          response,
          page(
            'Sign in – Acme',
            '<h1>Sign in to apply</h1><form method="post" action="/login">' +
              text('user', 'Email', 'email') +
              text('password', 'Password', 'password') +
              '<button type="submit">Sign in</button></form>',
          ),
        );
      }
      send(response, page('Not found', '<h1>Not found</h1>'), 404);
    })();
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return {
    url,
    state,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}
