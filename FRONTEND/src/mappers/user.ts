import type { UserDto, UserInfoDto } from "@/apis/api.schemas";
import type { UserInfoType, UserType } from "@/types/user";

import { ROLES } from "@/const/enum";
import { USER_STATUS } from "@/const/status";

/** The backend counts 1 normal, 2 banned, 3 deleted. */
const STATUS: Record<UserDto["status"], USER_STATUS> = {
  1: USER_STATUS.ACTIVE,
  2: USER_STATUS.BANNED,
  3: USER_STATUS.INACTIVE,
};

export const toUser = (dto: UserDto): UserType => ({
  id: dto.id,
  name: dto.name,
  email: dto.email,
  avatarUrl: dto.avatarUrl ?? "",
  roleName: dto.roleName ?? "",
  createdAt: dto.createdAt,
  status: STATUS[dto.status],
});

export const toUserInfo = (dto: UserInfoDto): UserInfoType => ({
  id: dto.id,
  name: dto.name,
  email: dto.email,
  avatarUrl: dto.avatarUrl ?? "",
  role: {
    // An account without a role gets the least access.
    id: dto.role?.id === ROLES.ADMIN ? ROLES.ADMIN : ROLES.BLOGGER,
    name: dto.role?.name ?? "",
  },
});
