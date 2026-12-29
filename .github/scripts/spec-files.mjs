import { readdirSync, readFileSync } from 'node:fs';

export const SPEC_DIR = 'docs/specs';

/** Reads every spec: its name, its `paths`, its AC prefix and its text. */
export const loadSpecs = () =>
  readdirSync(SPEC_DIR)
    .filter((file) => file.endsWith('.spec.md'))
    .map((file) => {
      const text = readFileSync(`${SPEC_DIR}/${file}`, 'utf8').replace(/\r\n/g, '\n');
      const header = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
      return {
        file,
        name: file.replace('.spec.md', ''),
        prefix: header.match(/^prefix: *([A-Z]+)$/m)?.[1],
        paths: [...header.matchAll(/^ {2}- (.+)$/gm)].map((match) => match[1].trim()),
        text,
      };
    });

/** True when `file` is `path` itself or lies inside it. */
export const isInside = (file, path) => file === path || file.startsWith(`${path}/`);

export const report = (title, problems) => {
  if (!problems.length) {
    console.log(`${title}: ok`);
    return;
  }
  console.error(`${title}: ${problems.length} problem(s)`);
  for (const problem of problems) console.error(`- ${problem}`);
  process.exitCode = 1;
};
