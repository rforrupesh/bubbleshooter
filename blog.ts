import { getCollection } from 'astro:content';
import type { Lang } from './i18n';

/** All posts, newest first. id looks like "en/how-to-aim". */
export async function allPosts() {
  const posts = await getCollection('blog');
  return posts
    .map((p) => ({ ...p, lang: p.id.split('/')[0] as Lang, slug: p.id.split('/')[1] }))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
