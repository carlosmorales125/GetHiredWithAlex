import assessFit from './assess-fit.v1.md?raw';
import chooseNext from './choose-next.v1.md?raw';
import classifyFields from './classify-fields.v1.md?raw';
import describeLetter from './describe-letter.v1.md?raw';
import draftAnswer from './draft-answer.v4.md?raw';
import editDocument from './edit-document.v1.md?raw';
import extractJob from './extract-job.v1.md?raw';
import hello from './hello.v1.md?raw';
import importResume from './import-resume.v1.md?raw';
import interpretCommand from './interpret-command.v8.md?raw';
import probe from './probe.v1.md?raw';
import tailorResume from './tailor-resume.v2.md?raw';
import suggestLetterStyle from './suggest-letter-style.v1.md?raw';
import writeLetter from './write-letter.v4.md?raw';
import type { Prompt } from '../models';

/** To change a prompt, add a new file with the next version, so past runs stay comparable. */
export const prompts = {
  assessFit: { version: 'assess-fit.v1', text: assessFit.trim() },
  chooseNext: { version: 'choose-next.v1', text: chooseNext.trim() },
  classifyFields: { version: 'classify-fields.v1', text: classifyFields.trim() },
  describeLetter: { version: 'describe-letter.v1', text: describeLetter.trim() },
  draftAnswer: { version: 'draft-answer.v4', text: draftAnswer.trim() },
  editDocument: { version: 'edit-document.v1', text: editDocument.trim() },
  extractJob: { version: 'extract-job.v1', text: extractJob.trim() },
  hello: { version: 'hello.v1', text: hello.trim() },
  importResume: { version: 'import-resume.v1', text: importResume.trim() },
  interpretCommand: { version: 'interpret-command.v8', text: interpretCommand.trim() },
  probe: { version: 'probe.v1', text: probe.trim() },
  tailorResume: { version: 'tailor-resume.v2', text: tailorResume.trim() },
  suggestLetterStyle: { version: 'suggest-letter-style.v1', text: suggestLetterStyle.trim() },
  writeLetter: { version: 'write-letter.v4', text: writeLetter.trim() },
} satisfies Record<string, Prompt>;
