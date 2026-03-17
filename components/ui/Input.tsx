"use client";

import clsx from "clsx";
import { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export default function Input({
  label,
  error,
  className,
  ...props
}: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold text-muted mb-1.5">
          {label}
        </label>
      )}
      <input
        className={clsx(
          "w-full bg-card border rounded-xl px-4 py-3 text-text-primary placeholder:text-muted/50 outline-none transition-colors focus:border-accent-primary",
          error ? "border-red-300" : "border-border",
          className
        )}
        {...props}
      />
      {error && (
        <p className="text-accent-red text-xs mt-1">{error}</p>
      )}
    </div>
  );
}
