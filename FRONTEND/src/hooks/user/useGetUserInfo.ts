import type { UserInfoType } from "@/types/user";

import { authGetInfo } from "@/apis/auth";
import { toUserInfo } from "@/mappers/user";

export const getUserInfo = async (): Promise<UserInfoType | null> => {
  try {
    const { result } = await authGetInfo();
    return toUserInfo(result);
  } catch {
    return null;
  }
}
