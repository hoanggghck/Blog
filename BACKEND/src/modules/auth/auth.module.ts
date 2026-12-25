import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SessionService } from './session.service';
import { GoogleTokenService } from './google-token.service';
import { Session } from './entities/session.entity';
import { User } from 'src/modules/user/entities/user.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([User, Session]),
        ConfigModule
    ],
    controllers: [AuthController],
    providers: [AuthService, SessionService, GoogleTokenService],
    exports: [TypeOrmModule]
})
export class AuthModule {}
