import { getPublishedPosts } from '../lib/posts';

// Only public IDs and the already-public repository revision are exposed.
// Scheduled builds compare this manifest with the currently deployed site.
export async function GET() {
  const posts = await getPublishedPosts();
  return new Response(JSON.stringify({
    commit: process.env.GITHUB_SHA || 'local',
    posts: posts.map(post => post.id).sort(),
  }), { headers: { 'Content-Type': 'application/json' } });
}
