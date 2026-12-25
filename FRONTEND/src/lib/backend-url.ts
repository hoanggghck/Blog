/** Where this server finds the backend. The browser only knows `/api`, which `middleware.ts` passes on. */
export const BACKEND_URL = process.env.INTERNAL_API || 'http://localhost:3088';
