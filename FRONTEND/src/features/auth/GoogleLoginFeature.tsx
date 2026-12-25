"use client";
import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";

import { useAuthGoogle } from "@/hooks/auth/useAuth";

/**
 * Google's own button, because only that one gives an ID token, which the backend can verify.
 * Shows nothing without a client ID.
 */
export default function GoogleLoginFeature() {
  const googleLogin = useAuthGoogle();
  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return null;

  return (
    <div className="flex justify-center">
      <GoogleLogin
        text="continue_with"
        locale="vi"
        onSuccess={({ credential }) => googleLogin.mutate({ idToken: credential ?? "" })}
        onError={() => toast.error("Đăng nhập Google thất bại")}
      />
    </div>
  );
}
