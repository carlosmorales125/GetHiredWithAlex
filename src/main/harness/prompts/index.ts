import assessFit from './assess-fit.v1.md?raw';
import extractJob from './extract-job.v1.md?raw';
import hello from './hello.v1.md?raw';
import importResume from './import-resume.v1.md?raw';
import probe from './probe.v1.md?raw';
import type { Prompt } from '../models';

/** To change a prompt, add a new file with the next version, so past runs stay comparable. */
export const prompts = {
  assessFit: { version: 'assess-fit.v1', text: assessFit.trim() },
  extractJob: { version: 'extract-job.v1', text: extractJob.trim() },
  hello: { version: 'hello.v1', text: hello.trim() },
  importResume: { version: 'import-resume.v1', text: importResume.trim() },
  probe: { version: 'probe.v1', text: probe.trim() },
} satisfies Record<string, Prompt>;
