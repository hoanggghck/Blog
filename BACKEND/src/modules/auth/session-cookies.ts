import type { CookieOptions, Request, Response } from 'express';

const SHARED: CookieOptions = { path: '/', sameSite: 'lax', secure: true };

/**
 * JavaScript in the page cannot read `refreshToken`. It can read `signedIn`, which only tells the frontend that there
 * is a session to renew and proves nothing.
 */
export const setSessionCookies = (res: Response, refreshToken: string, expiresAt: Date) => {
    const options = { ...SHARED, maxAge: expiresAt.getTime() - Date.now() };
    res.cookie('refreshToken', refreshToken, { ...options, httpOnly: true });
    res.cookie('signedIn', '1', options);
};

export const clearSessionCookies = (res: Response) => {
    res.clearCookie('refreshToken', { ...SHARED, httpOnly: true });
    res.clearCookie('signedIn', SHARED);
};

export const readRefreshToken = (req: Request) =>
    /(?:^|;\s*)refreshToken=([^;]*)/.exec(req.headers.cookie ?? '')?.[1];
