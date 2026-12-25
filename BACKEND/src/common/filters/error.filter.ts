import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { Request, Response } from 'express';

import { ErrorDto } from '../dto/error.dto';

/** Gives every failed request the same body, and logs the ones that are the server's fault. */
@Catch()
export class ErrorFilter implements ExceptionFilter {
    private readonly logger = new Logger(ErrorFilter.name);

    catch(error: unknown, host: ArgumentsHost) {
        const request = host.switchToHttp().getRequest<Request>();
        const response = host.switchToHttp().getResponse<Response>();
        const { status, ...answer } = describe(error);
        const body: ErrorDto = { ...answer, requestId: randomUUID() };

        if (status >= 500) {
            const detail = error instanceof Error ? error.stack : error;
            this.logger.error(`${request.method} ${request.path} failed, request ${body.requestId}\n${detail}`);
        }
        if (response.headersSent) response.end();
        else response.status(status).json(body);
    }
}

function describe(error: unknown) {
    if (error instanceof HttpException) {
        const status = error.getStatus();
        const answer = error.getResponse() as string | { code?: string; message?: string | string[] };
        const { code, message = error.message } = typeof answer === 'string' ? { message: answer } : answer;
        return {
            status,
            code: code ?? HttpStatus[status],
            // The validation pipe reports one message per field.
            message: Array.isArray(message) ? `Dữ liệu không hợp lệ: ${message.join('; ')}` : message,
        };
    }

    // The body parser throws plain errors with a status, such as 413 for a body that is too large.
    const status = (error as { statusCode?: number } | null)?.statusCode;
    if (status && status >= 400 && status < 500) {
        return { status, code: HttpStatus[status], message: 'Yêu cầu không hợp lệ' };
    }
    return {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        code: HttpStatus[HttpStatus.INTERNAL_SERVER_ERROR],
        message: 'Có lỗi xảy ra, vui lòng thử lại sau',
    };
}
