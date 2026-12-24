import { writeFileSync } from 'fs';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { createOpenApiDocument } from './openapi';

/** Writes the OpenAPI document to openapi.json. Preview mode starts no provider, so it needs no database. */
async function exportOpenApi() {
    const app = await NestFactory.create(AppModule, { preview: true, logger: ['error'], abortOnError: false });
    writeFileSync('openapi.json', JSON.stringify(createOpenApiDocument(app), null, 2));
}
void exportOpenApi();
