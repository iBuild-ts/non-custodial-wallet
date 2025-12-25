"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function cn(...classes: Array<string | false | undefined | null>): string {
  return classes.filter(Boolean).join(" ");
}

export default function BottomNav() {
  const pathname = usePathname();
  const items = [
    { href: "/dashboard", label: "Wallet", icon: "💎" },
    { href: "/send", label: "Send", icon: "🚀" },
    { href: "/settings", label: "Settings", icon: "⚙️" },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-slate-900/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-around px-4 py-2 safe-bottom">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center gap-1 rounded-2xl px-6 py-3 transition-all duration-300",
                active
                  ? "text-white"
                  : "text-slate-400 hover:text-slate-200",
              )}
            >
              {active && (
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-sm" />
              )}
              <div className={cn(
                "relative text-xl transition-transform",
                active && "scale-110"
              )}>
                {item.icon}
              </div>
              <span className={cn(
                "relative text-xs font-medium transition-all",
                active && "font-semibold"
              )}>
                {item.label}
              </span>
              {active && (
                <div className="absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
