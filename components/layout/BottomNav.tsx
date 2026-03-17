"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useAppStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n/context";

export default function BottomNav() {
  const pathname = usePathname();
  const { activeTab, setActiveTab } = useAppStore();
  const { t } = useI18n();

  const navItems = [
    {
      href: "/dashboard",
      label: t("navToday"),
      tab: "today" as const,
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
        </svg>
      ),
    },
    {
      href: "/dashboard",
      label: t("navMeal"),
      tab: "meal" as const,
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      ),
    },
    {
      href: "/history",
      label: t("navHistory"),
      tab: null,
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      ),
    },
    {
      href: "/profile",
      label: t("navProfile"),
      tab: null,
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20c1.8-3.2 5-5 7-5s5.2 1.8 7 5" />
        </svg>
      ),
    },
  ];

  const isActive = (item: (typeof navItems)[0]) => {
    if (item.tab === "today") return pathname === "/dashboard" && activeTab === "today";
    if (item.tab === "meal") return pathname === "/dashboard" && activeTab === "meal";
    return pathname === item.href;
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bottom-nav-safe px-3 pb-3">
      <div className="mx-auto max-w-lg">
        <div className="rounded-[28px] border border-border/80 bg-surface/90 backdrop-blur-2xl shadow-soft">
          <div className="grid grid-cols-4 items-end px-2 py-2">
            {navItems.map((item) => {
              const active = isActive(item);
              const isMeal = item.tab === "meal";

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={(e) => {
                    if (item.tab) {
                      if (pathname === "/dashboard") e.preventDefault();
                      setActiveTab(item.tab);
                    }
                  }}
                  className={clsx(
                    "relative flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl transition-all duration-200",
                    active ? "text-text-primary" : "text-muted hover:text-text-secondary",
                    isMeal && "translate-y-[-10px]"
                  )}
                >
                  {isMeal ? (
                    <div className={clsx(
                      "flex h-12 w-12 items-center justify-center rounded-2xl border transition-all duration-200 shadow-glow",
                      active
                        ? "border-accent-primary/40 bg-gradient-to-br from-accent-primary to-accent-secondary text-bg"
                        : "border-border bg-card-elevated text-text-primary"
                    )}>
                      {item.icon}
                    </div>
                  ) : (
                    <div className={clsx(
                      "flex h-10 w-10 items-center justify-center rounded-2xl transition-all duration-200",
                      active ? "bg-card-elevated text-accent-primary" : "text-muted"
                    )}>
                      {item.icon}
                    </div>
                  )}
                  <span className={clsx(
                    "text-[11px] font-semibold",
                    active ? "text-text-primary" : "text-muted"
                  )}>
                    {item.label}
                  </span>
                  {active && !isMeal && (
                    <span className="absolute bottom-0 h-1.5 w-1.5 rounded-full bg-accent-primary" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
