import { readFile } from 'node:fs/promises';

import { defineConfig } from 'orval';

/** The running backend, or a file written by `npm run openapi` in BACKEND. */
const SOURCE = process.env.OPENAPI_SOURCE ?? 'http://localhost:3088/docs-json';

interface OpenApiSpec {
  paths: Record<string, Record<string, { operationId: string; security?: unknown[] }>>;
}

const loadSpec = async (): Promise<OpenApiSpec> => {
  if (!SOURCE.startsWith('http')) return JSON.parse(await readFile(SOURCE, 'utf8'));
  const res = await fetch(SOURCE);
  if (!res.ok) throw new Error(`${SOURCE} answered ${res.status}`);
  return res.json();
};

/** `@Public()` in the backend becomes `security: []` in the document. */
const isPublic = (operation: { security?: unknown[] }) => operation.security?.length === 0;

export default defineConfig(async () => {
  const spec = await loadSpec();
  const publicIds = Object.values(spec.paths)
    .flatMap((methods) => Object.values(methods))
    .filter(isPublic)
    .map((operation) => operation.operationId);

  return {
    blog: {
      input: { target: { ...spec } },
      output: {
        mode: 'tags',
        target: 'src/apis/api.ts',
        client: 'axios-functions',
        httpClient: 'axios',
        clean: true,
        headers: true,
        override: {
          enumGenerationType: 'union',
          mutator: { path: 'src/lib/base-api.private.ts', name: 'privateRequest' },
          operations: Object.fromEntries(
            publicIds.map((id) => [
              id,
              { mutator: { path: 'src/lib/base-api.public.ts', name: 'publicRequest' } },
            ]),
          ),
        },
      },
    },
  };
});
