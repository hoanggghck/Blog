import { CallHandler, ExecutionContext, mixin, PayloadTooLargeException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

const MAX_SIZE = 5 * 1024 * 1024;

/** Reads the image in this field of the form. It stops at 5 MB, so a larger file does not fill the memory. */
export function ImageInterceptor(field: string) {
    class LimitedInterceptor extends FileInterceptor(field, { limits: { fileSize: MAX_SIZE } }) {
        async intercept(context: ExecutionContext, next: CallHandler) {
            try {
                return await super.intercept(context, next);
            } catch (error) {
                throw error instanceof PayloadTooLargeException ? new PayloadTooLargeException('Ảnh tối đa 5MB') : error;
            }
        }
    }
    return mixin(LimitedInterceptor);
}
