import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useRouter } from 'next/navigation';

import type { AxiosError } from "axios";
import type { UserInfoType } from "@/types";
import type { GoogleLoginType, LoginResponseType, LoginType, RegisterType } from "@/types/auth";

import { authGetInfo, authGoogleLogin, authLogin, authLogout, authRegister } from "@/apis/auth";
import { hasSession, renewAccessToken, waitForRenewal } from "@/lib/session";
import { toastError } from "@/lib/toast-error";
import { toGoogleLoginBody, toLoginBody, toRegisterBody, toTokens } from "@/mappers/auth";
import { toUserInfo } from "@/mappers/user";
import { useAuthenStore } from "@/stores/useAuthenStore";

/** The backend has set the cookies of the new session already. */
const startSession = ({ accessToken }: LoginResponseType) => {
  const { clearUser, setAccessToken } = useAuthenStore.getState();
  // Somebody else may be signed in still.
  clearUser();
  setAccessToken(accessToken);
};

export function useLogin() {
  const router = useRouter();
  return useMutation({
    mutationFn: async (p: LoginType) => await authLogin(toLoginBody(p)),
    onSuccess: async (res) => {
    const { result, message } = res;
    toast.success(message ?? '');
    if (result) {
      startSession(toTokens(result));
      router.back()
    }
    },
    onError: (err: AxiosError<{ message: string }>) => {
      toast.error(err.response?.data?.message ?? "Đăng nhập thất bại");
    },
  });
}

export function useRegister() {
    const router = useRouter();

    return useMutation({
        mutationFn: async (payload: RegisterType) => await authRegister(toRegisterBody(payload)),
        onSuccess: async (res) => {
            const { result, message } = res;
            toast.success(message ?? '');
            if (result) {
                startSession(toTokens(result));
                router.push('/');
            }
        },
        onError: (err: AxiosError<{ message: string }>) => {
            toast.error(err.response?.data?.message ?? "Đăng ký thất bại");
        },
    });
}

export function useAuthGoogle() {
  const router = useRouter();
  return useMutation({
    mutationFn: async (p: GoogleLoginType) => await authGoogleLogin(toGoogleLoginBody(p)),
    onSuccess: ({ result, message }) => {
      toast.success(message);
      startSession(toTokens(result));
      router.push('/');
    },
    onError: (err: AxiosError<{ message: string }>) => {
      toast.error(err.response?.data?.message ?? "Đăng nhập Google thất bại");
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const { clearUser } = useAuthenStore();
    return useMutation({
        mutationFn: async () => {
            await waitForRenewal();
            return await authLogout();
        },
        onSuccess: (res) => {
            toast.success(res.message);
            clearUser();
            // A page that needs a login must not stay open.
            router.refresh();
        },
        // Only the backend can remove the cookies, so the user is still signed in.
        onError: (err: AxiosError<{ message: string }>) => toastError(err, 'Đăng xuất thất bại, vui lòng thử lại'),
    });
}

export const useGetUser = () => {
  return useQuery<UserInfoType | null, Error>({
    queryKey: ["userInfo"],
    queryFn: async () => {
      // Renewed here and not by the private client: if the session is over, the page just stays that of a guest.
      if (!useAuthenStore.getState().accessToken) await renewAccessToken();
      const { result } = await authGetInfo();
      return toUserInfo(result);
    },
    enabled: hasSession(),
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,  
  });
}