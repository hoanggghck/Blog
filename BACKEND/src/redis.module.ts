import { Module, Global } from '@nestjs/common';
import Redis from 'ioredis';

import { redisOptions } from './config/connections';
import { Env, envConfig } from './config/env';

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_CLIENT',
      inject: [envConfig.KEY],
      useFactory: (env: Env) => {
        const client = new Redis(redisOptions(env));

        client.on('connect', () => console.log('✅ Redis connected'));
        // Only the stack: ioredis adds the refused command to the error, and for a login that includes the password.
        client.on('error', (err) => console.error('❌ Redis error:', err.stack));

        return client;
      },
    },
  ],
  exports: ['REDIS_CLIENT'],
})
export class RedisModule {}
