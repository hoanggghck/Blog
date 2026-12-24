import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useRouter } from 'next/navigation';
import { useGoogleLogin } from "@react-oauth/google";

import type { AxiosError } from "axios";
import type { UserInfoType } from "@/types";
import type { LoginType, RegisterType } from "@/types/auth";

import { authGetInfo, authGoogleLogin, authLogin, authLogout, authRegister } from "@/apis/auth";
import { removeCookies, setCookies } from "@/lib/cookies";
import { toastError } from "@/lib/toast-error";
import { toGoogleLoginBody, toLoginBody, toRegisterBody, toTokens } from "@/mappers/auth";
import { toUserInfo } from "@/mappers/user";
import { useAuthenStore } from "@/stores/useAuthenStore";


export function useLogin() {
  const router = useRouter();
  return useMutation({
    mutationFn: async (p: LoginType) => await authLogin(toLoginBody(p)),
    onSuccess: async (res) => {
    const { result, message } = res;
    toast.success(message ?? '');
    if (result) {
      const {accessToken, refreshToken} = toTokens(result);
      sessionStorage.setItem('accessToken', accessToken);
      await setCookies(refreshToken)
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
                const {accessToken, refreshToken} = toTokens(result);
                sessionStorage.setItem('accessToken', accessToken);
                await setCookies(refreshToken);
                router.push('/');
            }
        },
        onError: (err: any) => {
            const res = err.response
            toast.error(res.data.message || "Đăng ký thất bại");
        },
    });
}

export function useAuthGoogle() {
  const router = useRouter();

  return useGoogleLogin({
    flow: "implicit",
    onSuccess: async (tokenResponse) => {
        try {
            const { result } = await authGoogleLogin(toGoogleLoginBody({accessToken: tokenResponse.access_token}));
            if (result) {
                const {accessToken, refreshToken} = toTokens(result);
                sessionStorage.setItem('accessToken', accessToken);
                await setCookies(refreshToken);
                router.push('/');
            }
            
        } catch (err: any) {
            toast.error(err.message || "Đăng nhập Google thất bại");
        }
    },
    onError: () => toast.error("Login Google Failed"),
  });
}

export function useLogout() {
  const { clearUser } = useAuthenStore();
    return useMutation({
        mutationFn: async () => await authLogout(),
        onSuccess: (res) => {
            toast.success(res.message);
        },
        onError: (err: AxiosError<{ message: string }>) => toastError(err, 'Logout thất bại'),
        // Also on failure: a session the server already dropped must not stay in the browser.
        onSettled: () => {
            sessionStorage.removeItem('accessToken')
            removeCookies();
            clearUser();
        },
    });
}

export const useGetUser = () => {
  const token = typeof window !== "undefined" ? sessionStorage.getItem('accessToken') : null;
  return useQuery<UserInfoType | null, Error>({
    queryKey: ["userInfo"],
    queryFn: async () => {
      const { result } = await authGetInfo();
      return toUserInfo(result);
    },
    enabled: !!token,
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,  
  });
}