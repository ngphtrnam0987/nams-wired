import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { profile } from '../lib/siteData';

export async function GET(context: APIContext) {
  const posts = (await getCollection('diary')).sort((a, b) =>
    b.data.date.localeCompare(a.data.date),
  );

  return rss({
    title: `${profile.siteName} — Dev Diary`,
    description: `${profile.subtitle}: ${profile.tagline}`,
    site: context.site ?? 'https://nams-wired.pages.dev',
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: new Date(post.data.date.replace(' ', 'T') + ':00+07:00'),
      description: post.data.summary,
      link: `/diary/${post.data.slug}/`,
      categories: post.data.tags,
    })),
  });
}
