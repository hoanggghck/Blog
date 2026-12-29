// Fails when a pull request does not record Gate 1, its specs, or evidence for its AC.
// In CI the text comes from PR_BODY. Locally: PR_BODY_FILE=<file> BASE=origin/main node .github/scripts/check-pr.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

import { isInside, loadSpecs, report } from './spec-files.mjs';

const problems = [];
const source = process.env.PR_BODY_FILE ? readFileSync(process.env.PR_BODY_FILE, 'utf8') : (process.env.PR_BODY ?? '');
const body = source.replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '');

const section = (title) => body.split(/^## /m).find((part) => part.startsWith(`${title}\n`))?.slice(title.length).trim() ?? '';

if (!section('What changes')) problems.push('"What changes" is empty');
if (!/^(Approved by: *\S|Small change: *\S)/m.test(section('Gate 1'))) {
  problems.push('"Gate 1" does not say who approved the plan, or why this is a small change');
}

const specs = loadSpecs();
const knownIds = new Set(specs.flatMap((spec) => [...spec.text.matchAll(/^- \*\*([A-Z]+-\d+)\*\*/gm)].map((match) => match[1])));
const criteria = section('Acceptance criteria').split(/^(?=- \[)/m).filter((line) => line.startsWith('- ['));

if (!criteria.length) problems.push('"Acceptance criteria" has no "- [x] ID: ..." line');
if (criteria.length && !criteria.some((line) => /^- \[x\]/i.test(line))) problems.push('no acceptance criterion is ticked');
for (const line of criteria) {
  const id = line.match(/^- \[[ x]\] ([A-Z]+-\d+):/i)?.[1];
  if (!id) {
    problems.push(`write the AC as "- [x] ID: ...": ${line.split('\n')[0]}`);
    continue;
  }
  if (!id.startsWith('M-') && !knownIds.has(id)) problems.push(`${id} is not in any spec`);
  if (/^- \[x\]/i.test(line) && !/Evidence: *\S/.test(line)) problems.push(`${id} is ticked without "Evidence:"`);
  if (/^- \[ \]/.test(line) && !/Not checked: *\S/.test(line)) problems.push(`${id} is not ticked and has no "Not checked:" reason`);
}

const specSection = section('Spec');
if (!/[a-z]/.test(specSection)) problems.push('"Spec" names no spec and gives no reason');

const base = process.env.BASE ?? 'origin/main';
const changed = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' }).split('\n').filter(Boolean);
for (const { name, paths } of specs) {
  const file = changed.find((path) => paths.some((owned) => isInside(path, owned)));
  const isNamed = new RegExp(`(^|[^\\w-])${name}([^\\w-]|$)`).test(specSection);
  if (file && !isNamed) problems.push(`"Spec" does not name ${name}, which covers ${file}`);
}

report('Pull request', problems);
