import { ConflictException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

/** Turns the given Postgres error codes into a 409 with a message. Other errors pass through. */
const conflictOn = (codes: string[]) => async <T>(query: Promise<T>, message: string): Promise<T> => {
    try {
        return await query;
    } catch (error) {
        if (error instanceof QueryFailedError && codes.includes((error.driverError as { code?: string }).code ?? '')) {
            throw new ConflictException(message);
        }
        throw error;
    }
};

/** For a save: a unique column already holds this value. */
export const rejectDuplicate = conflictOn(['23505']);

/** For a delete: other rows still need this one. 23502 is ON DELETE SET NULL on a column that cannot be null. */
export const rejectInUse = conflictOn(['23503', '23502']);
