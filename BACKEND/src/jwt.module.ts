// jwt-global.module.ts
import { Global, Logger, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

const MIN_SECRET_LENGTH = 32;

/** Anyone who knows or guesses this secret can sign in as any user, so a weak one must not reach production. */
const getJwtSecret = (configService: ConfigService): string => {
    const secret = configService.get<string>('JWT_SECRET');
    if (!secret) throw new Error('JWT_SECRET is not set.');

    if (secret.length < MIN_SECRET_LENGTH) {
        const message = `JWT_SECRET is too short. Use at least ${MIN_SECRET_LENGTH} random characters, for example from "openssl rand -hex 32".`;
        if (configService.get<string>('NODE_ENV') === 'production') throw new Error(message);
        Logger.warn(message, 'JwtGlobalModule');
    }
    return secret;
};

@Global()
@Module({
    imports: [
        JwtModule.registerAsync({
            global: true,
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async (configService: ConfigService) => ({
                secret: getJwtSecret(configService),
                signOptions: { expiresIn: '1m' },
            }),
        }),
    ],
    exports: [JwtModule],
})
export class JwtGlobalModule {}
