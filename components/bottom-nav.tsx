"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Apple,
  Bookmark,
  Calendar,
  CheckCircle2,
  Dumbbell,
  Home,
  Languages,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/habits", label: "Habits", icon: CheckCircle2 },
  { href: "/calendar", label: "Agenda", icon: Calendar },
  { href: "/workout", label: "Workout", icon: Dumbbell },
  { href: "/nutrition", label: "Nutrition", icon: Apple },
  { href: "/wealth", label: "Patrimoine", icon: Wallet },
  { href: "/languages", label: "Langues", icon: Languages },
  { href: "/references", label: "Refs", icon: Bookmark },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  if (pathname === "/login" || pathname.startsWith("/auth/")) return null;

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-50 px-3 flex justify-center"
      style={{ paddingBottom: "calc(var(--safe-bottom) + 10px)" }}
    >
      <div className="glass-warm rounded-full w-full max-w-md p-1 flex items-center gap-0.5 overflow-x-auto no-scrollbar">
        {items.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              className={cn(
                "flex-none flex items-center justify-center h-10 rounded-full transition-all active:scale-95",
                active
                  ? "bg-primary text-primary-foreground px-3 gap-1.5 shadow-[0_6px_16px_hsl(45_80%_30%/0.4)]"
                  : "h-10 w-10 text-foreground/70 hover:text-foreground",
              )}
            >
              <Icon size={18} strokeWidth={active ? 2.4 : 1.8} />
              {active && (
                <span className="text-[11px] font-medium whitespace-nowrap pr-0.5">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
