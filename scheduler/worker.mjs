// Independent Cloudflare Cron Trigger. No inbound public HTTP route is needed.
// GITHUB_TOKEN is a Worker secret, never a repository variable or source file.
const DISPATCH_URL = 'https://api.github.com/repos/bbldr7/bbldr7.github.io/actions/workflows/pages.yml/dispatches';

export async function dispatchPublication(token, fetchImpl = fetch) {
  if (!token) throw new Error('GITHUB_TOKEN Worker secret is missing');
  const response = await fetchImpl(DISPATCH_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'bbldr-log-scheduler',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify({ ref: 'main', inputs: { check_only: 'true' } }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`GitHub dispatch failed: HTTP ${response.status}`);
  return response.status;
}

export default {
  async scheduled(_controller, env) {
    const status = await dispatchPublication(env.GITHUB_TOKEN);
    console.log(`GitHub publication check requested: HTTP ${status}`);
  },
};
