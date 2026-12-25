import { Module, Global } from '@nestjs/common';
import Redis, { RedisOptions } from 'ioredis';

import { ThrottleService } from './common/throttle/throttle.service';
import { redisOptions } from './config/connections';
import { Env, envConfig } from './config/env';

export function createRedisClient(options: RedisOptions) {
  const client = new Redis(options);

  client.on('connect', () => console.log('✅ Redis connected'));
  // Only the stack: ioredis adds the refused command to the error, and for a login that includes the password.
  client.on('error', (err) => console.error('❌ Redis error:', err.stack));

  return client;
}

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_CLIENT',
      inject: [envConfig.KEY],
      useFactory: (env: Env) => createRedisClient(redisOptions(env)),
    },
    ThrottleService,
  ],
  exports: ['REDIS_CLIENT', ThrottleService],
})
export class RedisModule {}
