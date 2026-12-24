import type { GoogleLoginDto, LoginDto, RegisterDto, TokenDto } from "@/apis/api.schemas";
import type { GoogleLoginType, LoginResponseType, LoginType, RegisterType } from "@/types/auth";

export const toTokens = (dto: TokenDto): LoginResponseType => ({
  accessToken: dto.accessToken,
  refreshToken: dto.refreshToken,
});

export const toLoginBody = (form: LoginType): LoginDto => ({
  username: form.username,
  password: form.password,
});

export const toRegisterBody = (form: RegisterType): RegisterDto => ({
  username: form.username,
  email: form.email,
  password: form.password,
});

export const toGoogleLoginBody = (form: GoogleLoginType): GoogleLoginDto => ({
  accessToken: form.accessToken,
});
