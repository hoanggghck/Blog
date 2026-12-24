import type { Metadata } from "next";

import MembershipFeature from "@/features/membership/MembershipFeature";

export const metadata: Metadata = {
  title: "Hội viên — Nâng cấp tài khoản",
  description: "Chọn gói hội viên phù hợp để mở khóa toàn bộ tính năng viết blog.",
};

export default function MembershipPage() {
  return <MembershipFeature />;
}
