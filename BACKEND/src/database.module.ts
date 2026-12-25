import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { databaseOptions } from './config/connections';
import { envConfig } from './config/env';

@Module({
    imports: [TypeOrmModule.forRootAsync({ inject: [envConfig.KEY], useFactory: databaseOptions })],
})
export class DatabaseModule {}
