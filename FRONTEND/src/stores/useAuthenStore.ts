import { create } from "zustand";

import type { UserInfoType } from "@/types/user";

import { ROLES } from "@/const/enum";

type AuthType = {
  isAuthorize: boolean;
  user: UserInfoType;
  /** Only in memory, so it is gone after a reload. `lib/session.ts` gets a new one for the session in the cookie. */
  accessToken: string | null;
  setAccessToken: (accessToken: string) => void;
  setUser: (user: UserInfoType) => void;
  clearUser: () => void;
};
const initialUser: UserInfoType = {
  id: 0,
  name: "",
  email: "",
  avatarUrl: "",
  role: {
    id: ROLES.BLOGGER,
    name: ""
  }
};

export const useAuthenStore = create<AuthType>((set) => ({
  isAuthorize: false,
  user: initialUser,
  accessToken: null,
  setAccessToken: (accessToken) => set({ accessToken }),
  setUser: (user) => {
    set({ user });
    set({ isAuthorize: true });
  },
  clearUser: () => {
    set({ user: initialUser, accessToken: null, isAuthorize: false });
  },
}));