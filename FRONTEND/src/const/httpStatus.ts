export const HTTP_STATUS = {
    Success: 200,
    Created: 201,
    BadRequest: 400,
    Unauthorized: 401,
    Forbidden: 403,
    NotFound: 404,
}

/** `code` of the 401 that a token refresh solves. Any other 401 ends the session. */
export const ACCESS_TOKEN_EXPIRED = 'ACCESS_TOKEN_EXPIRED';
