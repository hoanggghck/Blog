"use client";
import toast from "react-hot-toast";

import PricingCard from "@/components/membership/PricingCard";

type PlanKey = "basic" | "pro" | "vip";

const PLANS: {
  key: PlanKey;
  name: string;
  price: string;
  period?: string;
  features: string[];
  highlighted?: boolean;
}[] = [
  {
    key: "basic",
    name: "Cơ bản",
    price: "Miễn phí",
    features: [
      "Đăng tối đa 3 bài/tháng",
      "Đọc toàn bộ bài viết",
      "Bình luận bài viết",
      "Tối đa 3.000 ký tự/bài",
    ],
  },
  {
    key: "pro",
    name: "Pro",
    price: "60.000đ",
    period: "tháng",
    features: [
      "Đăng tối đa 10 bài/tháng",
      "Đẩy bài lên top trang chủ",
      "Badge Pro trên hồ sơ",
      "Tối đa 6.000 ký tự/bài",
      "Hỗ trợ ưu tiên",
    ],
  },
  {
    key: "vip",
    name: "VIP",
    price: "200.000đ",
    period: "tháng",
    highlighted: true,
    features: [
      "Đăng tối đa 50 bài/tháng",
      "Đẩy top + ghim bài nổi bật",
      "Badge VIP nổi bật trên hồ sơ",
      "Tối đa 10.000 ký tự/bài",
      "Thống kê chi tiết bài viết",
      "Hỗ trợ 24/7",
    ],
  },
];

// The API knows no plans yet, so everyone counts as being on the free one.
const CURRENT_PLAN: PlanKey = "basic";

export default function MembershipFeature() {
  function handleSelect(plan: (typeof PLANS)[number]) {
    if (plan.key === CURRENT_PLAN) return;
    // Stands in for a request that the API does not offer yet.
    setTimeout(() => {
      toast.success(`Đã đăng ký gói ${plan.name} thành công!`);
    }, 800);
  }

  return (
    <section className="py-12 px-4">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900">Nâng cấp tài khoản</h1>
        <p className="mt-2 text-gray-500 text-base max-w-xl mx-auto">
          Chọn gói phù hợp để mở khóa toàn bộ tính năng và tăng tầm ảnh hưởng của bạn trên nền tảng.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto items-center">
        {PLANS.map((plan) => (
          <PricingCard
            key={plan.key}
            name={plan.name}
            price={plan.price}
            period={plan.period}
            features={plan.features}
            highlighted={plan.highlighted}
            current={plan.key === CURRENT_PLAN}
            onSelect={() => handleSelect(plan)}
          />
        ))}
      </div>

      <p className="text-center text-xs text-gray-400 mt-10">
        Thanh toán hàng tháng. Hủy bất kỳ lúc nào. Không hoàn tiền sau khi kích hoạt.
      </p>
    </section>
  );
}
