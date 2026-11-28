import { getCollection } from 'astro:content';
import type { Lang } from './i18n';

/** All posts, newest first. File path: src/content/blog/<lang>/<slug>.md */
export async function allPosts() {
  const posts = await getCollection('blog');
  return posts
    .map((p) => ({ ...p, lang: p.id.split('/')[0] as Lang, slug: p.id.split('/')[1] }))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
export type Post = Awaited<ReturnType<typeof allPosts>>[number];

/** Routes for one language. Posts with the same translationKey are linked in the language switcher. */
export async function postPaths(lang: Lang) {
  const posts = await allPosts();
  return posts
    .filter((p) => p.lang === lang)
    .map((post) => {
      const alt: Partial<Record<Lang, string>> = {};
      for (const p of posts) if (p.data.translationKey === post.data.translationKey) alt[p.lang] = `blog/${p.slug}`;
      return { params: { slug: post.slug }, props: { post, alt } };
    });
}
