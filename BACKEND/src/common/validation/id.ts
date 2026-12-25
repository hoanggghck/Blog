import { applyDecorators, BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { IsInt, Max, Min } from 'class-validator';

/** The largest Postgres integer, which is the type of every id. */
export const MAX_INT = 2 ** 31 - 1;

/** For an id in a body or a form. */
export const IsId = (message: string) =>
    applyDecorators(IsInt({ message }), Min(1, { message }), Max(MAX_INT, { message }));

/** For an id in the path. Unlike `ParseIntPipe` it also rejects numbers that the column cannot hold. */
@Injectable()
export class ParseIdPipe implements PipeTransform<unknown, number> {
    transform(value: unknown): number {
        const id = Number(value);
        if (!Number.isInteger(id) || id < 1 || id > MAX_INT) throw new BadRequestException('Id không hợp lệ');
        return id;
    }
}
