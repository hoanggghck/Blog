import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { UserService } from 'src/modules/user/user.service';
import { ROLES } from '../constant/role';

/** Runs after JwtAuthGuard, which sets `request.userId`. */
@Injectable()
export class RolesGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly userService: UserService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const roles = this.reflector.getAllAndOverride<ROLES[]>('roles', [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!roles) return true;

        const { userId } = context.switchToHttp().getRequest();
        if (!(await this.userService.hasRole(userId, ...roles))) {
            throw new ForbiddenException('Bạn không có quyền thực hiện thao tác này');
        }
        return true;
    }
}
