import { applyDecorators, SetMetadata } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';

/** Skips the login check and says so in the OpenAPI document, so clients know which routes need a token. */
export const Public = () => applyDecorators(SetMetadata('isPublic', true), ApiOperation({ security: [] }));
