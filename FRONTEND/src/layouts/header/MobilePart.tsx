"use client";
import Link from "next/link";
import { Menu, Search, PenSquare, LogOut } from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { DialogTitle } from "@radix-ui/react-dialog";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger
} from "@/components/ui/sheet";
import { Logo } from "@/components/commons/Logo";
import { useLogout } from "@/hooks/auth/useAuth";

export default function MobilePart({navItems = []}: {navItems: Record<string, string>[]}) {
  const logout = useLogout();

  return (
    <div className="flex w-full items-center justify-between gap-2 md:hidden">
      <div className="flex items-center py-2">
        <Link href="/" className="flex items-center gap-2">
          <Logo size={28} className="p-1.5" />
          <span className="text-xl font-bold text-white">
            BlogTechnology
          </span>
        </Link>
      </div>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Mở menu">
            <Menu className="h-6 w-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-74 p-0">
          <VisuallyHidden>
            <DialogTitle>Menu</DialogTitle>
            <p>Mobile navigation</p>
          </VisuallyHidden>
          <nav className="flex flex-col p-4 gap-3">
            <Button variant="outline" className="flex items-center gap-2">
              <Search className="w-4 h-4" /> Tìm kiếm
            </Button>
            <div className="border-t my-3"></div>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
            <div className="border-t my-3"></div>
            <Link href="/blog/create" className="w-full">
              <Button className="bg-purple-600 text-white flex items-center gap-2 hover:bg-purple-700 w-full">
                <PenSquare className="w-4 h-4" /> Viết bài
              </Button>
            </Link>
            <Button onClick={() => logout.mutate()} className="bg-purple-600 text-white flex items-center gap-2 hover:bg-purple-700">
              <LogOut className="w-4 h-4" /> Đăng xuất
            </Button>
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}
