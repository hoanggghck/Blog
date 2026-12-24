import { ApiProperty } from '@nestjs/swagger';

/** Body of every failed request. */
export class ErrorDto {
    statusCode: number;

    /** One message, or one per invalid field when validation fails. */
    @ApiProperty({ oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }] })
    message: string | string[];

    error?: string;
}
