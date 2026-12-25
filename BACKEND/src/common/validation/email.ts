import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsEmail } from 'class-validator';

/** The one spelling in which an email is stored and looked up. */
export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const IsEmailAddress = () =>
    applyDecorators(
        Transform(({ value }) => (typeof value === 'string' ? normalizeEmail(value) : value)),
        IsEmail({}, { message: 'Email không hợp lệ' }),
    );
