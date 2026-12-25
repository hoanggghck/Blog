/** Body of every failed request. */
export class ErrorDto {
    /** `ACCESS_TOKEN_EXPIRED`, or the name of the HTTP status, such as `NOT_FOUND`. */
    code: string;

    message: string;

    /** Written to the log when the server is at fault. */
    requestId: string;
}
