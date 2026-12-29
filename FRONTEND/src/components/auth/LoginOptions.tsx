import { ArrowRight, LogIn, UserX } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/commons/Logo";
import { Card, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface LoginOptionsProps {
  onLogin: () => void;
  onGuest: () => void;
}

export function LoginOptions({ onLogin, onGuest }: LoginOptionsProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white py-10">
      <Card className="w-full max-w-md shadow-xl rounded-2xl px-3 sm:px-5">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <Logo />
          </div>
          <CardTitle className="text-2xl font-bold">Chào mừng!</CardTitle>
          <p className="text-gray-500 text-sm mt-1">
            Chọn cách bạn muốn tiếp tục
          </p>
        </div>

        <div className="flex flex-col gap-3 mt-4">
          <button
            onClick={onLogin}
            className="group flex items-center gap-4 border-2 border-purple-200 hover:border-purple-500 rounded-xl p-4 text-left transition-colors"
          >
            <div className="bg-purple-100 group-hover:bg-purple-200 p-2.5 rounded-full transition-colors">
              <LogIn className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-800">Đăng nhập</p>
              <p className="text-xs text-gray-500 mt-0.5">
                Truy cập đầy đủ tính năng với tài khoản của bạn
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-500 transition-colors" />
          </button>

          <button
            onClick={onGuest}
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
          <Link href="/register" className="text-primary hover:underline">
            Đăng ký miễn phí
          </Link>
        </p>
      </Card>
    </div>
  );
}
