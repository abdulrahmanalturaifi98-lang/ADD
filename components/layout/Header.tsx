"use client";

import { format } from "date-fns";
import { arSA } from "date-fns/locale";

interface HeaderProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}

export default function Header({ title, subtitle, rightSlot }: HeaderProps) {
  const today = format(new Date(), "EEEE، d MMMM", { locale: arSA });

  return (
    <header className="px-4 pt-4 pb-2">
      <div className="flex items-center justify-between">
        
        <div className="space-y-0.5">
          <h1 className="text-xl font-black text-text-primary">
            {title}
          </h1>

          {subtitle ? (
            <p className="text-sm text-muted">
              {subtitle}
            </p>
          ) : (
            <p className="text-sm text-muted">
              {today}
            </p>
          )}
        </div>

        {rightSlot && (
          <div className="flex items-center gap-2">
            {rightSlot}
          </div>
        )}
        
      </div>
    </header>
  );
}