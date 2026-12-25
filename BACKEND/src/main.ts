import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { MyLogger } from './logger/my.log';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    app.useLogger(new MyLogger());
    configureApp(app);
    await app.listen(3088);
}
bootstrap();
