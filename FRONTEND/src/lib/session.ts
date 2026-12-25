import type { LoginResponseType } from '@/types/auth';

import { publicRequest } from '@/lib/base-api.public';
import { useAuthenStore } from '@/stores/useAuthenStore';

/** The backend sets this cookie together with the refresh token, which JavaScript cannot see. */
export const hasSession = () => typeof document !== 'undefined' && /(?:^|; )signedIn=1/.test(document.cookie);

let renewal: Promise<void> | null = null;

/** Gets an access token for the session in the cookie. Everyone who needs it at the same time shares one request. */
export function renewAccessToken() {
  renewal ??= publicRequest<{ result: LoginResponseType }>({ url: '/refresh', method: 'POST' })
    .then(({ result }) => useAuthenStore.getState().setAccessToken(result.accessToken))
    .finally(() => {
      renewal = null;
    });
  return renewal;
}

/** For a logout: the answer of a renewal that arrives after it would set the cookies again. */
export const waitForRenewal = () => renewal?.catch(() => {});
