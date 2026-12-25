import { CanActivate, ExecutionContext, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ipKeyGenerator } from 'express-rate-limit';

import { ThrottleService } from './throttle.service';

type Limit = { name: string; limit: number; minutes: number };

/**
 * Allows a user `limit` requests within `minutes`. On a public route it counts for the address of the visitor.
 * Routes with the same `name` count together.
 */
export const Throttle = (name: string, limit: number, minutes: number) =>
    SetMetadata('throttle', { name, limit, minutes } satisfies Limit);

/** Runs after JwtAuthGuard, which sets `request.userId`. */
@Injectable()
export class ThrottleGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly throttle: ThrottleService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const rule = this.reflector.get<Limit | undefined>('throttle', context.getHandler());
        if (!rule) return true;

        const { userId, ip } = context.switchToHttp().getRequest();
        // Whoever has one IPv6 address has a whole block of them, so the block counts as one.
        await this.throttle.count(`${rule.name}:${userId ?? ipKeyGenerator(ip)}`, rule.limit, rule.minutes);
        return true;
    }
}
