import clsx from "clsx";
import { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated";
}

export default function Card({
  children,
  variant = "default",
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={clsx(
        "rounded-2xl border border-border p-4",
        variant === "default" && "bg-card",
        variant === "elevated" && "bg-card-elevated shadow-soft",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
