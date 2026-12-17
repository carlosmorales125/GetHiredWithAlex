import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import { DEFAULT_AGENT_LIMITS, type ApplyQuestion, type FillSetup } from '@shared/apply';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import { createHarness } from '../../src/main/harness/service';
import { findBrowser } from '../../src/main/mcp/browsers';
import { createAgentBrowser } from '../../src/main/mcp/agent-browser';
import { companyClaims } from '../../src/main/personal/draft';
import { fullProfile } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';

/** Needs Ollama running, and Chrome or Edge. Set ALEX_LIVE_MODEL to use another installed model. */
const model = process.env.ALEX_LIVE_MODEL ?? 'qwen3:4b';
const target = (contextLength: number) => ({
  provider: 'ollama' as const,
  baseUrl: 'http://localhost:11434',
  model,
  structured: 'schema' as const,
  contextLength,
  free: true,
});

it.skipIf(findBrowser() === null)(
  'a real model and a real browser fill the mock job site, and stop before Submit',
  { timeout: 600_000 },
  async () => {
    const folder = mkdtempSync(join(tmpdir(), 'alex live agent '));
    const documents = join(folder, 'documents');
    const site = await startMockAts();
    const events: HarnessEvent[] = [];
    const browser = createAgentBrowser({
      command: process.execPath,
      folders: {
        browsers: join(folder, 'browsers'),
        profile: join(folder, 'profile'),
        output: join(folder, 'output'),
        documents,
      },
      allowPrivate: true,
      headless: true,
    });
    const harness = createHarness({
      readPage: () => Promise.reject(new Error('No job page is read here')),
      checkpointsFile: join(folder, 'checkpoints.db'),
      secrets: () => null,
      fetch: (url, init) => fetch(url, init),
      browser,
      emit: (event) => events.push(event),
    });
    const runId = randomUUID();
    const targets = { apply: target(32_768), cover_letter: target(16_384) };
    const work = { runId, graph: 'apply' as const, targets };
    try {
      const { mkdirSync } = await import('node:fs');
      mkdirSync(documents, { recursive: true });
      const files = {
        resume: join(documents, 'resume.pdf'),
        cover_letter: join(documents, 'letter.pdf'),
      };
      for (const path of Object.values(files)) writeFileSync(path, '%PDF-1.4\n');
      const fill: FillSetup = {
        company: 'Acme',
        language: 'en',
        // The mock job site is a US form.
        jobCountry: 'US',
        files,
        items: fullProfile,
        answers: [],
        resume: null,
        limits: DEFAULT_AGENT_LIMITS,
      };
      await harness.handlers['harness:start']({
        ...work,
        input: { url: `${site.url}/jobs/1`, mode: 'agent', fill },
      });

      const asked: ApplyQuestion[] = [];
      for (;;) {
        await vi.waitFor(
          () =>
            expect(['harness:interrupt', 'harness:done', 'harness:error']).toContain(
              events.at(-1)?.type,
            ),
          { timeout: 300_000, interval: 250 },
        );
        const last = events.at(-1)!;
        if (last.type !== 'harness:interrupt') break;
        const question = graphContracts.apply.question.parse(last.payload.question);
        asked.push(question);
        events.push({ type: 'harness:cancelled', payload: { runId } });
        if (question.kind === 'review_drafts') {
          await harness.handlers['harness:answer']({
            ...work,
            answer: {
              action: 'drafts',
              answers: question.drafts.map(({ label, text }) => ({ label, text })),
            },
          });
        } else if (question.kind === 'review_before_submit') {
          await harness.handlers['harness:answer']({ ...work, answer: { action: 'not_now' } });
        } else {
          await harness.handlers['harness:answer']({ ...work, answer: { action: 'stop' } });
        }
      }

      if (process.env.ALEX_LIVE_OUTPUT) {
        writeFileSync(
          join(process.env.ALEX_LIVE_OUTPUT, 'apply-agent.json'),
          JSON.stringify(
            {
              asked,
              steps: site.state.steps,
              last: events.at(-1),
              all: events.map(({ type, payload }) => [
                type,
                (payload as { finishedNode?: string }).finishedNode,
              ]),
            },
            null,
            1,
          ),
        );
      }
      expect(events.at(-1)?.type).toBe('harness:done');
      expect(asked.map(({ kind }) => kind)).toEqual(['review_drafts', 'review_before_submit']);
      const [draft] = (asked[0] as Extract<ApplyQuestion, { kind: 'review_drafts' }>).drafts;
      expect(draft!.text.length).toBeGreaterThan(20);
      // Contact details are restored only on this computer, never written by the model.
      expect(draft!.text).not.toContain('{{');
      // Alex knows nothing about Acme but its name: anything the draft says about it is marked.
      for (const claim of companyClaims(draft!.text, 'Acme', 'en')) {
        expect(draft!.problems).toContain(claim);
      }
      expect(site.state.submitted).toBe(false);
      expect(site.state.steps[0]).toMatchObject({ first: 'Maya', resume: 'resume.pdf' });
      expect(site.state.steps[1]?.years).toMatch(/^\d+$/);
      expect(site.state.steps[1]?.why).toBe(draft!.text.replace(/\s+/g, ' ').trim());
    } finally {
      harness.close();
      await browser.close();
      await site.close();
      rmSync(folder, { recursive: true, force: true });
    }
  },
);
