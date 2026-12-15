import assessFit from './assess-fit.v1.md?raw';
import describeLetter from './describe-letter.v1.md?raw';
import extractJob from './extract-job.v1.md?raw';
import hello from './hello.v1.md?raw';
import defaultLetterStyle from './letter-style-default.v1.md?raw';
import importResume from './import-resume.v1.md?raw';
import probe from './probe.v1.md?raw';
import tailorResume from './tailor-resume.v1.md?raw';
import writeLetter from './write-letter.v1.md?raw';
import type { Prompt } from '../models';

/** To change a prompt, add a new file with the next version, so past runs stay comparable. */
export const prompts = {
  assessFit: { version: 'assess-fit.v1', text: assessFit.trim() },
  describeLetter: { version: 'describe-letter.v1', text: describeLetter.trim() },
  defaultLetterStyle: { version: 'letter-style-default.v1', text: defaultLetterStyle.trim() },
  extractJob: { version: 'extract-job.v1', text: extractJob.trim() },
  hello: { version: 'hello.v1', text: hello.trim() },
  importResume: { version: 'import-resume.v1', text: importResume.trim() },
  probe: { version: 'probe.v1', text: probe.trim() },
  tailorResume: { version: 'tailor-resume.v1', text: tailorResume.trim() },
  writeLetter: { version: 'write-letter.v1', text: writeLetter.trim() },
} satisfies Record<string, Prompt>;
