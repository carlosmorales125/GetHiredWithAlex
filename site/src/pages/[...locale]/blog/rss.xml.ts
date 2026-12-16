import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { codeOfSlug, languagePaths, localePath } from '../../../i18n/languages';
import { translator } from '../../../i18n';
import { postsFor } from '../../../lib/blog';

export const getStaticPaths = languagePaths;

export async function GET(context: APIContext) {
  const code = codeOfSlug(context.params.locale);
  const { t } = translator(code);
  const posts = await postsFor(code);
  return rss({
    title: `Alex: ${t('blog.title')}`,
    description: t('blog.lead'),
    site: context.site!,
    customData: `<language>${code}</language>`,
    items: posts.map(({ post, slug }) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: localePath(code, `/blog/${slug}`),
      categories: post.data.tags,
    })),
  });
}
