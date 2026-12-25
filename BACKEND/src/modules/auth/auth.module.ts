import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SessionService } from './session.service';
import { Session } from './entities/session.entity';
import { User } from 'src/modules/user/entities/user.entity';
import { Role } from 'src/modules/role/entities/role.entity';
import { HttpModule } from '@nestjs/axios';

@Module({
    imports: [
        TypeOrmModule.forFeature([User, Session]),
        TypeOrmModule.forFeature([Role]),
        HttpModule.register({}),
        ConfigModule
    ],
    controllers: [AuthController],
    providers: [AuthService, SessionService],
    exports: [TypeOrmModule]
})
export class AuthModule {}
