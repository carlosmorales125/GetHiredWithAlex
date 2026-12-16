/**
 * Blog posts by language. Each English post (`blog/en/<slug>.md`) may have translations with the
 * same slug in other language folders. A language without a translation shows the English post,
 * labeled "In English" (never translated in the browser).
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { LANGUAGES, type LanguageCode } from '../../../src/shared/languages';

export type Post = CollectionEntry<'blog'>;

// Astro lowercases entry ids (`pt-BR/x.md` becomes `pt-br/x`): match the folder without case.
const languageOf = (post: Post): LanguageCode | undefined => {
  const folder = post.id.split('/')[0];
  return LANGUAGES.find(({ code }) => code.toLowerCase() === folder)?.code;
};
export const slugOfPost = (post: Post) => post.id.split('/').slice(1).join('/');

export interface Shown {
  post: Post;
  slug: string;
  /** The English post stands in for a missing translation. */
  inEnglish: boolean;
  /** Languages this post exists in, for hreflang. */
  languages: LanguageCode[];
}

let all: Promise<Post[]> | undefined;
const published = () => (all ??= getCollection('blog', ({ data }) => !data.draft));

/** Every English post, as the reader of `code` sees it, newest first. */
export async function postsFor(code: LanguageCode): Promise<Shown[]> {
  const posts = await published();
  return posts
    .filter((post) => languageOf(post) === 'en')
    .map((english) => {
      const slug = slugOfPost(english);
      const translations = posts.filter((post) => slugOfPost(post) === slug);
      const own = translations.find((post) => languageOf(post) === code);
      return {
        post: own ?? english,
        slug,
        inEnglish: !own,
        languages: LANGUAGES.map((language) => language.code).filter((language) =>
          translations.some((post) => languageOf(post) === language),
        ),
      };
    })
    .sort((a, b) => b.post.data.date.getTime() - a.post.data.date.getTime());
}

export const tagSlug = (tag: string) =>
  tag
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{Mark}/gu, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-|-$/g, '');
