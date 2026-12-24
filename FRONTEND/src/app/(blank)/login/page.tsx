"use client";
import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { LogIn, UserX, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import logo from "@/assets/logo.png";
import { useAuthGoogle, useLogin } from "@/hooks/auth/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type Mode = "select" | "login";

const loginSchema = z.object({
  username: z.string().min(1, "Tài khoản không được để trống"),
  password: z.string().min(6, "Mật khẩu phải ít nhất 6 ký tự"),
});
type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const [mode, setMode] = useState<Mode>("select");
  const router = useRouter();

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const loginMutation = useLogin();
  const googleLogin = googleClientId ? useAuthGoogle() : () => null;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  const onSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  // ── Mode Selection Screen ────────────────────────────────────────────────
  if (mode === "select") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white py-10">
        <Card className="w-full max-w-md shadow-xl rounded-2xl px-3 sm:px-5">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-purple-600 p-2 rounded-full flex items-center justify-center">
                <Image
                  src={logo}
                  alt="BlogTechnology Logo"
                  width={32}
                  height={32}
                  className="rounded"
                />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold">Chào mừng!</CardTitle>
            <p className="text-gray-500 text-sm mt-1">
              Chọn cách bạn muốn tiếp tục
            </p>
          </div>

          <div className="flex flex-col gap-3 mt-4">
            {/* Login mode */}
            <button
              onClick={() => setMode("login")}
              className="group flex items-center gap-4 border-2 border-purple-200 hover:border-purple-500 rounded-xl p-4 text-left transition-colors"
            >
              <div className="bg-purple-100 group-hover:bg-purple-200 p-2.5 rounded-full transition-colors">
                <LogIn className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-800">Đăng nhập</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Truy cập đầy đủ tính năng với tài khoản của bạn
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-500 transition-colors" />
            </button>

            {/* Guest mode */}
            <button
              onClick={() => router.push("/membership")}
              className="group flex items-center gap-4 border-2 border-gray-200 hover:border-gray-400 rounded-xl p-4 text-left transition-colors"
            >
              <div className="bg-gray-100 group-hover:bg-gray-200 p-2.5 rounded-full transition-colors">
                <UserX className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-800">
                  Tiếp tục không cần đăng nhập
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Thanh toán nhanh với tư cách khách
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
            </button>
          </div>

          <Separator className="my-5" />

          <p className="text-center text-sm text-gray-500">
            Chưa có tài khoản?{" "}
            <a href="/register" className="text-purple-600 hover:underline">
              Đăng ký miễn phí
            </a>
          </p>
        </Card>
      </div>
    );
  }

  // ── Login Form Screen ────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center bg-white py-10">
      <Card className="w-full max-w-md shadow-xl rounded-2xl px-3 sm:px-5">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-purple-600 p-2 rounded-full flex items-center justify-center">
              <Image
                src={logo}
                alt="BlogTechnology Logo"
                width={32}
                height={32}
                className="rounded"
              />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Chào mừng trở lại</CardTitle>
          <p className="text-gray-500 text-sm mt-1">
            Đăng nhập vào tài khoản của bạn để tiếp tục viết và đọc nội dung tuyệt vời
          </p>
        </div>

        <div>
          {!!googleClientId && (
            <Button
              variant="outline"
              className="w-full cursor-pointer mb-3"
              onClick={() => googleLogin()}
            >
              <FcGoogle className="w-4 h-4 mr-2" /> Tiếp tục với Google
            </Button>
          )}
          <div className="flex items-center my-6">
            <Separator className="flex-1" />
            <span className="mx-3 text-xs text-gray-500">
              HOẶC TIẾP TỤC VỚI TÀI KHOẢN
            </span>
            <Separator className="flex-1" />
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="username">Tài khoản</Label>
              <Input
                id="username"
                placeholder="Nhập tài khoản của bạn"
                type="text"
                {...register("username")}
              />
              {errors.username && (
                <p className="text-red-500 text-xs">{errors.username.message}</p>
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
                className="text-sm text-gray-500 hover:text-purple-600"
              >
                ← Quay lại
              </button>
              <Link href="#" className="text-sm text-purple-600 hover:underline">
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
            <a href="/register" className="text-purple-600 hover:underline">
              Đăng ký
            </a>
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
