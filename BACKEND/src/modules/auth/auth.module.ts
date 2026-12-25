import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SessionService } from './session.service';
import { GoogleTokenService } from './google-token.service';
import { Session } from './entities/session.entity';
import { UserModule } from 'src/modules/user/user.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Session]),
        ConfigModule,
        UserModule,
    ],
    controllers: [AuthController],
    providers: [AuthService, SessionService, GoogleTokenService],
})
export class AuthModule {}
