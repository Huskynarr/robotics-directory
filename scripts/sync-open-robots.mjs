import { readFile, writeFile, rename } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const root = new URL('../data/open-robots/', import.meta.url);

export function projectRepositories(projects) {
  const names = [...new Set(Object.values(projects).flatMap((p) => p.repositories || []))].sort();
  for (const name of names) {
    if (!/^[\w-]+\/[\w.-]+$/.test(name) || /\/\.{1,2}$/.test(name)) {
      throw new Error(`Invalid GitHub repository: ${name}`);
    }
  }
  return names;
}

// Only sync public activity. Repository-level licence detection cannot tell design
// files, firmware, third-party components and documentation apart.
export async function syncRepositories(
  names,
  previous,
  { token, request = fetch, today = new Date().toISOString().slice(0, 10) } = {},
) {
  const next = {};
  const failures = [];
  let limited = false;
  for (const name of names) {
    try {
      if (limited) throw new Error('GitHub rate limit');
      const response = await request(`https://api.github.com/repos/${name}`, {
        headers: {
          Accept: 'application/vnd.github+json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        redirect: 'error',
        signal: AbortSignal.timeout(15000),
      });
      if (
        response.status === 429 ||
        (response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0')
      )
        limited = true;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (
        data.private !== false ||
        data.full_name?.toLowerCase() !== name.toLowerCase() ||
        typeof data.archived !== 'boolean' ||
        !/^\d{4}-\d{2}-\d{2}T/.test(data.pushed_at) ||
        !Number.isFinite(Date.parse(data.pushed_at))
      )
        throw new Error('Invalid public repository');
      next[name] = {
        pushedAt: data.pushed_at.slice(0, 10),
        archived: data.archived,
        checkedAt: today,
      };
    } catch (error) {
      failures.push(`${name}: ${error.message}`);
      if (previous[name]) next[name] = previous[name];
    }
  }
  return { next, failures };
}

async function main() {
  const target = new URL('repositories.json', root);
  const { projects } = JSON.parse(await readFile(new URL('projects.json', root), 'utf8'));
  const names = projectRepositories(projects);
  const previous = JSON.parse(await readFile(target, 'utf8'));
  const { next, failures } = await syncRepositories(names, previous, {
    token: process.env.GH_TOKEN || process.env.GITHUB_TOKEN,
  });
  for (const message of failures) console.warn(message);
  console.log(`Refreshed ${names.length - failures.length}/${names.length} GitHub repositories`);
  if (Object.keys(next).length !== names.length || failures.length === names.length)
    throw new Error('Incomplete GitHub snapshot, leaving the previous file intact');
  const temp = new URL('repositories.json.tmp', root);
  await writeFile(temp, JSON.stringify(next, null, 2) + '\n');
  await rename(temp, target);
  if (failures.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
