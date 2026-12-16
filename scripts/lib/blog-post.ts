/**
 * A blog post as texts to translate (`pnpm blog:translate`): its title, description, hero image
 * description, tags and Markdown blocks. Code blocks, dates, links and image paths are never
 * translated, and the checks here make sure a translation kept them.
 */
import { createHash } from 'node:crypto';
import { parse, stringify } from 'yaml';

export interface Post {
  front: Record<string, unknown>;
  /** Markdown blocks, split at blank lines; fenced code stays one block. */
  blocks: string[];
}

export function readPost(markdown: string): Post {
  const text = markdown.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!match) throw new Error('A blog post needs front matter');
  const front = parse(match[1]!) as Record<string, unknown>;
  const blocks: string[] = [];
  let current: string[] = [];
  let fenced = false;
  for (const line of text.slice(match[0].length).split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (!fenced && line.trim() === '') {
      if (current.length > 0) blocks.push(current.join('\n'));
      current = [];
    } else {
      current.push(line);
    }
  }
  if (current.length > 0) blocks.push(current.join('\n'));
  return { front, blocks };
}

const isCode = (block: string) => /^\s*(```|~~~)/.test(block);

/** The texts of a post, keyed like the app's texts so the same pipeline checks them. */
export function textsOfPost(post: Post): Map<string, string> {
  const texts = new Map<string, string>();
  for (const field of ['title', 'description', 'heroAlt']) {
    const value = post.front[field];
    if (typeof value === 'string' && value.trim()) texts.set(`post:${field}`, value);
  }
  const tags = Array.isArray(post.front.tags) ? (post.front.tags as unknown[]) : [];
  tags.forEach((tag, index) => {
    if (typeof tag === 'string') texts.set(`post:tag${index}`, tag);
  });
  post.blocks.forEach((block, index) => {
    if (!isCode(block)) texts.set(`post:block${index}`, block);
  });
  return texts;
}

/** A short hash of the English post, kept in each translation to notice later changes. */
export const postHash = (markdown: string) =>
  createHash('sha256').update(markdown.replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);

/** The translated post: the English front matter with translated texts, and the source hash. */
export function buildPost(english: Post, texts: Map<string, string>, hash: string): string {
  const front: Record<string, unknown> = { ...english.front };
  for (const field of ['title', 'description', 'heroAlt']) {
    const text = texts.get(`post:${field}`);
    if (text !== undefined) front[field] = text;
  }
  if (Array.isArray(english.front.tags)) {
    front.tags = (english.front.tags as unknown[]).map(
      (tag, index) => texts.get(`post:tag${index}`) ?? tag,
    );
  }
  front.translatedFrom = { language: 'en', hash };
  const blocks = english.blocks.map((block, index) => texts.get(`post:block${index}`) ?? block);
  return `---\n${stringify(front, { lineWidth: 0 }).trimEnd()}\n---\n\n${blocks.join('\n\n')}\n`;
}

/** Link and image targets in a Markdown text: `](target)`. */
const targetsOf = (text: string) =>
  [...text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)].map((match) => match[1]!);
const listItems = (text: string) =>
  text.split('\n').filter((line) => /^\s*([-*+]|\d+\.)\s/.test(line)).length;
const headingLevel = (text: string) => /^(#{1,6})\s/.exec(text)?.[1]?.length ?? 0;

/** What a translation changed that it must keep: links, image paths, list items, headings. */
export function postProblems(
  english: Map<string, string>,
  translated: Map<string, string>,
): Map<string, string> {
  const problems = new Map<string, string>();
  for (const [key, source] of english) {
    const text = translated.get(key);
    if (text === undefined) continue;
    const before = targetsOf(source);
    const after = targetsOf(text);
    if (before.join('\n') !== after.join('\n')) {
      problems.set(key, `links changed: ${before.join(', ')} became ${after.join(', ')}`);
    } else if (listItems(source) !== listItems(text)) {
      problems.set(key, `list items changed: ${listItems(source)} became ${listItems(text)}`);
    } else if (headingLevel(source) !== headingLevel(text)) {
      problems.set(key, 'heading level changed');
    }
  }
  return problems;
}

/** Whether the English changed since this translation was made. */
export function isStale(translation: string, english: string): boolean {
  const from = readPost(translation).front.translatedFrom as { hash?: unknown } | null;
  return from?.hash !== postHash(english);
}
