"use client";
import { useState } from "react";
import { LogIn } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";

import GoogleLoginFeature from "./GoogleLoginFeature";
import { LoginOptions } from "@/components/auth/LoginOptions";
import { Logo } from "@/components/commons/Logo";
import { useLogin } from "@/hooks/auth/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type Mode = "select" | "login";

const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải ít nhất 6 ký tự"),
});
type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginFeature() {
  const [mode, setMode] = useState<Mode>("select");
  const router = useRouter();

  const loginMutation = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  const onSubmit = (data: LoginFormData) => {
    // Not in the hook, because this must not run once the visitor has left the form.
    loginMutation.mutate(data, { onSuccess: () => router.back() });
  };

  if (mode === "select") {
    return <LoginOptions onLogin={() => setMode("login")} onGuest={() => router.push("/membership")} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white py-10">
      <Card className="w-full max-w-md shadow-xl rounded-2xl px-3 sm:px-5">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <Logo />
          </div>
          <CardTitle className="text-2xl font-bold">Chào mừng trở lại</CardTitle>
          <p className="text-gray-500 text-sm mt-1">
            Đăng nhập vào tài khoản của bạn để tiếp tục viết và đọc nội dung tuyệt vời
          </p>
        </div>

        <div>
          <GoogleLoginFeature />
          <div className="flex items-center my-6">
            <Separator className="flex-1" />
            <span className="mx-3 text-xs text-gray-500">
              HOẶC TIẾP TỤC VỚI TÀI KHOẢN
            </span>
            <Separator className="flex-1" />
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                placeholder="Nhập email của bạn"
                type="email"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-red-500 text-xs">{errors.email.message}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Mật khẩu</Label>
              <Input
                id="password"
                placeholder="Nhập mật khẩu"
                type="password"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-red-500 text-xs">{errors.password.message}</p>
              )}
            </div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setMode("select")}
                className="text-sm text-gray-500 hover:text-primary"
              >
                ← Quay lại
              </button>
              <Link href="#" className="text-sm text-primary hover:underline">
                Quên mật khẩu?
              </Link>
            </div>
            <Button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 cursor-pointer"
              disabled={isSubmitting}
            >
              <LogIn className="w-4 h-4 mr-2" />
              {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
            </Button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">
            Không có tài khoản?{" "}
            <Link href="/register" className="text-primary hover:underline">
              Đăng ký
            </Link>
          </p>
        </div>

        <p className="mt-5 text-xs text-gray-400">
          Bằng cách đăng nhập, bạn đồng ý với{" "}
          <a href="#" className="underline">Điều khoản dịch vụ</a>{" "}và{" "}
          <a href="#" className="underline">Chính sách bảo mật của chúng tôi</a>
        </p>
      </Card>
    </div>
  );
}
