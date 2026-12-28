import { ClassSerializerInterceptor, ForbiddenException, ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cors from 'cors';
import * as express from 'express';
import helmet from 'helmet';

import { IMAGE_FOLDER } from './common/constant/image-folder';
import { ErrorFilter } from './common/filters/error.filter';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { Env, envConfig } from './config/env';
import { setupSwagger } from './openapi';

/** What surrounds every request. The server and the e2e tests share it. */
export function configureApp(app: NestExpressApplication) {
    const env = app.get<Env>(envConfig.KEY);
    const reflector = app.get(Reflector);

    // Requests come through Caddy, in development through the frontend. This makes `req.ip` the address of the visitor,
    // which both pass on. Only a server in the same private network is believed.
    app.set('trust proxy', ['loopback', 'linklocal', 'uniquelocal']);

    app.use(
        helmet({
            // Would make browsers ask for the files of Swagger UI over https, which a development server does not have.
            contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
            // Browsers get these answers from the address of the website, so it would force https on that and its subdomains.
            strictTransportSecurity: false,
        }),
    );

    // In development, the pages that show the images are on another address.
    app.use('/images', helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }), cors(), express.static(IMAGE_FOLDER));
    if (env.NODE_ENV !== 'production') setupSwagger(app);

    app.enableCors({
        // Not only for CORS: it keeps the pages of other sites from using the session cookie.
        origin: (origin, callback) => {
            // Same-origin GET requests, such as those from Swagger UI, carry no Origin
            if (!origin || env.CORS_ORIGINS.includes(origin)) return callback(null, true);
            return callback(new ForbiddenException('Địa chỉ gọi API không được phép'), false);
        },
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        allowedHeaders: 'Content-Type, Authorization, Cache-Control',
    });

    app.useGlobalPipes(
        new ValidationPipe({
            transform: true,
            whitelist: true,
            forbidNonWhitelisted: true,
            stopAtFirstError: true,
        }),
    );
    app.useGlobalFilters(new ErrorFilter());
    app.useGlobalInterceptors(
        new TimeoutInterceptor(reflector),
        new ClassSerializerInterceptor(reflector),
        new TransformInterceptor(),
    );
}
