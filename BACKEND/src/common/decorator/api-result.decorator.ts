import { HttpStatus, RequestMethod, Type } from '@nestjs/common';
import { HTTP_CODE_METADATA, METHOD_METADATA } from '@nestjs/common/constants';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';

import { EnvelopeDto } from 'src/common/dto/envelope.dto';
import type { BaseResponseType } from 'src/types/base-reponse';

type RouteReturning<T> = <M extends (...args: any[]) => Promise<T | BaseResponseType<T>>>(
    target: object,
    key: string | symbol,
    descriptor: TypedPropertyDescriptor<M>,
) => void;

const PRIMITIVES = new Map<unknown, string>([
    [String, 'string'],
    [Number, 'number'],
    [Boolean, 'boolean'],
]);

/**
 * Documents the `result` of a route inside the `{ code, message, result }` envelope.
 * The route does not compile when it returns something that does not fit the model.
 * Place it above `@Get()`, `@Post()`...: the status code is read from them.
 *
 * @example `@ApiResult(BlogDto)`, `@ApiResult([CategoryDto])`, `@ApiResult(Boolean)`
 */
export function ApiResult<T>(model: [Type<T>]): RouteReturning<T[]>;
export function ApiResult<T>(model: Type<T>): RouteReturning<T>;
export function ApiResult(model: Type | [Type]): RouteReturning<any> {
    return (target, key, descriptor) => {
        const handler = descriptor.value!;
        const method: RequestMethod | undefined = Reflect.getMetadata(METHOD_METADATA, handler);
        if (method === undefined) {
            throw new Error(`@ApiResult() must be above the route decorator of ${String(key)}()`);
        }
        const status: number =
            Reflect.getMetadata(HTTP_CODE_METADATA, handler) ??
            (method === RequestMethod.POST ? HttpStatus.CREATED : HttpStatus.OK);

        const item = Array.isArray(model) ? model[0] : model;
        const primitive = PRIMITIVES.get(item);
        const itemSchema = primitive ? { type: primitive } : { $ref: getSchemaPath(item) };
        const result = Array.isArray(model) ? { type: 'array', items: itemSchema } : itemSchema;

        ApiExtraModels(EnvelopeDto, ...(primitive ? [] : [item]))(target, key, descriptor);
        ApiResponse({
            status,
            description: '',
            schema: {
                allOf: [
                    { $ref: getSchemaPath(EnvelopeDto) },
                    { type: 'object', properties: { result }, required: ['result'] },
                ],
            },
        })(target, key, descriptor);
    };
}
