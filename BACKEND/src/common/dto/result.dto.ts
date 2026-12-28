export class IdDto {
    id: number;
}

export class SuccessDto {
    success: boolean;
}

/** Id and name of a related row. */
export class RefDto {
    id: number;
    name: string;
}

/** Whoever wrote a post or a comment. */
export class AuthorDto extends RefDto {
    avatarUrl: string | null;
}

export class PageDto {
    page: number;
    total: number;
    limit: number;
}
