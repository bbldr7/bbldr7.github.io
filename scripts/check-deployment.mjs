import { readFile, appendFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export function samePublicationState(built, live) {
  return Boolean(built && live && typeof built.commit === 'string'
    && built.commit === live.commit && Array.isArray(built.posts)
    && Array.isArray(live.posts) && built.posts.length === live.posts.length
    && built.posts.every((id, index) => typeof id === 'string' && id === live.posts[index]));
}

export async function shouldDeploy({ event, checkOnly = false, built, fetchLive }) {
  // Push and ordinary manual runs deploy, including site-design changes.
  // External schedulers use workflow_dispatch with check_only=true.
  if (event !== 'schedule' && !(event === 'workflow_dispatch' && checkOnly)) return true;
  try {
    return !samePublicationState(built, await fetchLive());
  } catch {
    // An unavailable or invalid live manifest is not a reason to miss a post.
    return true;
  }
}

async function main() {
  const built = JSON.parse(await readFile(new URL('../dist/publication-state.json', import.meta.url), 'utf8'));
  const deploy = await shouldDeploy({
    event: process.env.GITHUB_EVENT_NAME,
    checkOnly: process.env.BBLDR_CHECK_ONLY === 'true',
    built,
    fetchLive: async () => {
      const url = new URL('https://bbldr7.github.io/publication-state.json');
      url.searchParams.set('check', String(Date.now()));
      const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
  });
  console.log(deploy ? 'Deployment needed.' : 'No publication changes; skipping deployment.');
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `deploy=${deploy}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
