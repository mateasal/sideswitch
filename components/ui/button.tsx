import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold transition disabled:pointer-events-none disabled:opacity-60",
        variant === "primary" &&
          "bg-accent text-accent-foreground hover:bg-[#1f4f45]",
        variant === "secondary" &&
          "border border-border bg-surface text-foreground hover:bg-[#f3f0e9]",
        variant === "ghost" && "text-foreground hover:bg-[#f3f0e9]",
        className,
      )}
      {...props}
    />
  );
}
