// jwt-global.module.ts
import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { Env, envConfig } from './config/env';

@Global()
@Module({
    imports: [
        JwtModule.registerAsync({
            global: true,
            inject: [envConfig.KEY],
            useFactory: (env: Env) => ({
                secret: env.JWT_SECRET,
                signOptions: { expiresIn: '1m' },
            }),
        }),
    ],
    exports: [JwtModule],
})
export class JwtGlobalModule {}
