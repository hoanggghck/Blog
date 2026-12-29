import Image from "next/image";

import logo from "@/assets/logo.png";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: number;
  className?: string;
}

export function Logo({ size = 32, className }: LogoProps) {
  return (
    <div className={cn("bg-primary p-2 rounded-full flex items-center justify-center", className)}>
      <Image
        src={logo}
        alt="BlogTechnology Logo"
        width={size}
        height={size}
        className="rounded"
      />
    </div>
  );
}
