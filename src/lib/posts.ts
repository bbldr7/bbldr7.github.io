import { getCollection } from 'astro:content';
import { isPublished, recentFirst } from './publishing.mjs';

// Fix one publication instant for every route in a production build.
const buildTime = process.env.BBLDR_BUILD_TIME ? Date.parse(process.env.BBLDR_BUILD_TIME) : Date.now();
if (!Number.isFinite(buildTime)) throw new Error('Invalid BBLDR_BUILD_TIME');

export async function getPublishedPosts() {
  const now = import.meta.env.DEV ? Date.now() : buildTime;
  return recentFirst(await getCollection('posts', ({ data }) => isPublished(data, now)));
}
