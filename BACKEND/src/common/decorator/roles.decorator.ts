import { SetMetadata } from '@nestjs/common';

import { ROLES } from '../constant/role';

/** Only users with one of these roles may call the route. Enforced by RolesGuard, which is registered globally. */
export const Roles = (...roles: ROLES[]) => SetMetadata('roles', roles);
