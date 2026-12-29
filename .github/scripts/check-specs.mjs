// Fails when a module, screen or route has no spec, or when a spec names one that does not exist.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

import { SPEC_DIR, isInside, loadSpecs, report } from './spec-files.mjs';

const SECTIONS = ['Purpose', 'Access', 'Behaviour', 'Acceptance criteria', 'Known gaps'];
const APIS = 'FRONTEND/src/apis';

const problems = [];
const specs = loadSpecs();

const folders = (path) =>
  readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => `${path}/${entry.name}`);

const pages = (path) => [
  ...(existsSync(`${path}/page.tsx`) ? [`${path}/page.tsx`] : []),
  ...folders(path).flatMap(pages),
];

/** The generated client has every documented route, and CI keeps it in step with the backend. */
const routesInCode = () => {
  const routes = new Set();
  for (const file of readdirSync(APIS)) {
    const text = readFileSync(`${APIS}/${file}`, 'utf8');
    for (const [, url, method] of text.matchAll(/url: `([^`]+)`, method: '([A-Z]+)'/g)) {
      routes.add(`${method} ${url.replace(/\$\{(\w+)\}/g, ':$1')}`);
    }
  }
  return routes;
};

const seenIds = new Map();
const seenPrefixes = new Map();
const routesInSpecs = new Set();
const index = readFileSync(`${SPEC_DIR}/README.md`, 'utf8');

for (const { file, prefix, paths, text } of specs) {
  if (!prefix) problems.push(`${file}: no "prefix" in the header`);
  if (!paths.length) problems.push(`${file}: no "paths" in the header`);
  if (!index.includes(`(${file})`)) problems.push(`${file}: missing in ${SPEC_DIR}/README.md`);
  if (seenPrefixes.has(prefix)) problems.push(`${file}: prefix ${prefix} belongs to ${seenPrefixes.get(prefix)}`);
  seenPrefixes.set(prefix, file);

  for (const path of paths) {
    if (!existsSync(path)) problems.push(`${file}: path does not exist: ${path}`);
  }
  for (const section of SECTIONS) {
    if (!text.includes(`\n## ${section}\n`)) problems.push(`${file}: no section "${section}"`);
  }

  const ids = [...text.matchAll(/^- \*\*([A-Z]+-\d+)\*\*/gm)].map((match) => match[1]);
  if (!ids.length) problems.push(`${file}: no acceptance criteria`);
  for (const id of ids) {
    if (!id.startsWith(`${prefix}-`)) problems.push(`${file}: ${id} does not start with ${prefix}-`);
    if (seenIds.has(id)) problems.push(`${file}: ${id} is already used in ${seenIds.get(id)}`);
    seenIds.set(id, file);
  }
  for (const [, route] of text.matchAll(/`((?:GET|POST|PUT|PATCH|DELETE) \/[^`\s]*)`/g)) routesInSpecs.add(route);
}

const mustHaveSpec = [
  ...folders('BACKEND/src/modules'),
  ...folders('FRONTEND/src/features').flatMap((folder) => [folder, ...folders(folder)]),
  ...pages('FRONTEND/src/app'),
];
for (const path of mustHaveSpec) {
  const covered = specs.some((spec) => spec.paths.some((owned) => isInside(path, owned) || isInside(owned, path)));
  if (!covered) problems.push(`no spec covers ${path}`);
}

const routes = routesInCode();
for (const route of routes) if (!routesInSpecs.has(route)) problems.push(`no spec names the route ${route}`);
for (const route of routesInSpecs) if (!routes.has(route)) problems.push(`a spec names a route that does not exist: ${route}`);

report(`Specs (${specs.length} files, ${seenIds.size} AC, ${routes.size} routes)`, problems);
