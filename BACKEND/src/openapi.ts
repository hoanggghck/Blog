import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { ErrorDto } from './common/dto/error.dto';

export const createOpenApiDocument = (app: INestApplication) => {
    const config = new DocumentBuilder()
        .setTitle('Blog API')
        .setVersion('1.0')
        .addBearerAuth()
        // Every route needs a token unless it has @Public(), the same default as JwtAuthGuard.
        .addSecurityRequirements('bearer')
        .addGlobalResponse({ status: 'default', description: 'Lỗi', type: ErrorDto })
        .build();

    return SwaggerModule.createDocument(app, config, {
        // Client function names come from this: `BlogController.findAll` becomes `blogFindAll`.
        operationIdFactory: (controller, method) => `${controller.replace(/Controller$/, '')}_${method}`,
    });
};

/** Serves Swagger UI at /docs and the document at /docs-json, except in production. */
export const setupSwagger = (app: INestApplication) => {
    if (process.env.NODE_ENV === 'production') return;
    SwaggerModule.setup('docs', app, () => createOpenApiDocument(app));
};
