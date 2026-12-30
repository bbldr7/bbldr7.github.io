import { getCollection } from 'astro:content';
import { isPublished, recentFirst } from './publishing.mjs';

export async function getPublishedPosts() {
  const now = Date.now();
  return recentFirst(await getCollection('posts', ({ data }) => isPublished(data, now)));
}
