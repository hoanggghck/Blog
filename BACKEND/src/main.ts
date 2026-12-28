import { ShutdownSignal } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';

import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { Env, envConfig } from './config/env';
import { MyLogger } from './logger/my.log';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.useLogger(new MyLogger());
    configureApp(app);
    // Docker and Ctrl+C. The exit is needed in a container, where the main program ignores a signal it does not handle.
    app.enableShutdownHooks([ShutdownSignal.SIGTERM, ShutdownSignal.SIGINT], { useProcessExit: true });
    await app.listen(app.get<Env>(envConfig.KEY).APP_PORT);
}
bootstrap();
