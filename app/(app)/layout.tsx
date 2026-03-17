"use client";

import BottomNav from "@/components/layout/BottomNav";
import Toast from "@/components/ui/Toast";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-lg mx-auto safe-bottom">
        {children}
      </div>
      <BottomNav />
      <Toast />
    </div>
  );
}
