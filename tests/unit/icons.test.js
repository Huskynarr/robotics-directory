import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { getUsedIcons } from '../../scripts/build-icons.mjs';

it('ships every icon the source uses and no others (run `pnpm icons` to update)', async () => {
  const css = await readFile(new URL('../../src/assets/icons/icons.css', import.meta.url), 'utf8');
  const shipped = [...css.matchAll(/^\.fa-([a-z0-9-]+) \{/gm)].map(([, name]) => name);
  expect(shipped).toEqual(await getUsedIcons());
});
