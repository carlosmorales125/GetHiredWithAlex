import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Glossary } from './check-locales';
import type { Chat, ChatRequest } from './translate';

export interface ChatSetup {
  baseUrl: string;
  apiKey: string | undefined;
  /** The model that translates, and the one that translates back and scores. */
  model: string;
  checkModel: string;
  glossary: Glossary | undefined;
  style: Record<string, string>;
  languageName: (code: string) => string;
}

const PROMPTS = join(import.meta.dirname, '../i18n/prompts');

/** The system prompt for a step, with its {{fields}} filled in. */
export function promptFor(request: ChatRequest, setup: ChatSetup): string {
  const glossary = (setup.glossary?.terms ?? [])
    .flatMap((term) => {
      // The first form is the word itself; the rest are only accepted forms for the check.
      const word = term.forms[request.language]?.[0];
      return word ? [`"${term.id}": ${word}`] : [];
    })
    .join('; ');
  const fields: Record<string, string> = {
    language: setup.languageName(request.language),
    style: setup.style[request.language] ?? '',
    styleAll: setup.style.all ?? '',
    glossary,
  };
  return readFileSync(join(PROMPTS, `${request.role}.md`), 'utf8').replace(
    /\{\{(\w+)\}\}/g,
    (_m, name: string) => fields[name] ?? '',
  );
}

/** What the model reads after the system prompt. */
export function messageFor(request: ChatRequest): string {
  const rest: Partial<ChatRequest> = { ...request };
  delete rest.role;
  delete rest.language;
  return JSON.stringify(rest, null, 1);
}

/** The first JSON object in a reply, which some models wrap in a code fence. */
export function jsonIn(reply: string): Record<string, unknown> {
  const start = reply.indexOf('{');
  const end = reply.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('no JSON object in the reply');
  const value: unknown = JSON.parse(reply.slice(start, end + 1));
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('the reply is not a JSON object');
  }
  return value as Record<string, unknown>;
}

/** A Chat for any OpenAI-compatible server: OpenRouter, or a local one. Retries bad JSON once. */
export function openAiChat(setup: ChatSetup): Chat {
  return async (request) => {
    const model =
      request.role === 'back' || request.role === 'score' ? setup.checkModel : setup.model;
    let lastError: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await fetch(`${setup.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(setup.apiKey ? { authorization: `Bearer ${setup.apiKey}` } : {}),
        },
        body: JSON.stringify({
          model,
          temperature: request.role === 'score' ? 0 : 0.2,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: promptFor(request, setup) },
            { role: 'user', content: messageFor(request) },
          ],
        }),
      });
      if (!response.ok)
        throw new Error(`${model}: HTTP ${response.status} ${await response.text()}`);
      const body = (await response.json()) as { choices?: { message?: { content?: string } }[] };
      try {
        return jsonIn(body.choices?.[0]?.message?.content ?? '');
      } catch (error) {
        lastError = error;
      }
    }
    throw new Error(`${model}: ${lastError instanceof Error ? lastError.message : 'bad reply'}`);
  };
}

/** Prices per token from the live model list, or null when the server has none (local). */
export async function pricesOf(baseUrl: string, model: string) {
  try {
    const response = await fetch(`${baseUrl}/models`);
    if (!response.ok) return null;
    const { data } = (await response.json()) as {
      data?: { id: string; pricing?: { prompt?: string; completion?: string } }[];
    };
    const found = data?.find(({ id }) => id === model)?.pricing;
    if (!found) return null;
    return { input: Number(found.prompt ?? 0), output: Number(found.completion ?? 0) };
  } catch {
    return null;
  }
}

/** A rough token count: about three characters a token over these mixed texts. */
export const tokensIn = (characters: number) => Math.ceil(characters / 3);

/** OpenRouter itself, over https: only there does the OpenRouter key go. */
export function isOpenRouter(baseUrl: string): boolean {
  try {
    const url = new URL(baseUrl);
    return url.protocol === 'https:' && url.hostname === 'openrouter.ai' && url.username === '';
  } catch {
    return false;
  }
}
