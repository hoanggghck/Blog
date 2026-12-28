import { ConflictException, HttpException, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

/** Turns the given Postgres error codes into an exception with a message. Other errors pass through. */
const rejectOn =
    (codes: string[], Exception: new (message: string) => HttpException) =>
    async <T>(query: Promise<T>, message: string): Promise<T> => {
        try {
            return await query;
        } catch (error) {
            const isExpected =
                error instanceof QueryFailedError && codes.includes((error.driverError as { code?: string }).code ?? '');
            throw isExpected ? new Exception(message) : error;
        }
    };

/** For a save: a unique column already holds this value. */
export const rejectDuplicate = rejectOn(['23505'], ConflictException);

/** For a save: a row that this one belongs to does not exist, or no longer. */
export const rejectMissing = rejectOn(['23503'], NotFoundException);

/** For a delete: other rows still need this one. 23502 is ON DELETE SET NULL on a column that cannot be null. */
export const rejectInUse = rejectOn(['23503', '23502'], ConflictException);
