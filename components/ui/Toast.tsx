"use client";

import { useAppStore } from "@/lib/store";

export default function Toast() {
  const { toast } = useAppStore();

  if (!toast.visible) return null;

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] animate-toast-in">
      <div className="bg-accent-green text-bg px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-accent-green/20 whitespace-nowrap">
        {toast.message}
      </div>
    </div>
  );
}
