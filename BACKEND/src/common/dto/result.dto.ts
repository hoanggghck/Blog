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

export class PageDto {
    page: number;
    total: number;
    limit: number;
}
