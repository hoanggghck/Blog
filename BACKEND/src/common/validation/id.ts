import { applyDecorators, BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { IsInt, Max, Min } from 'class-validator';

/** The largest Postgres integer, which is the type of every id. */
export const MAX_INT = 2 ** 31 - 1;

/** Whether a row can have this id. Postgres answers a query for any other number with an error. */
export const isId = (value: number) => Number.isInteger(value) && value >= 1 && value <= MAX_INT;

/** For an id in a body or a form. */
export const IsId = (message: string) =>
    applyDecorators(IsInt({ message }), Min(1, { message }), Max(MAX_INT, { message }));

/** For an id in the path. Unlike `ParseIntPipe` it also rejects numbers that the column cannot hold. */
@Injectable()
export class ParseIdPipe implements PipeTransform<unknown, number> {
    transform(value: unknown): number {
        const id = Number(value);
        if (!isId(id)) throw new BadRequestException('Id không hợp lệ');
        return id;
    }
}
