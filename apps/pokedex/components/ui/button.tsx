import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "outline" | "ghost" | "secondary";
type Size = "default" | "icon";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  const variantClass =
    variant === "outline"
      ? "border border-border bg-transparent hover:bg-muted"
      : variant === "ghost"
        ? "bg-transparent hover:bg-muted text-muted-foreground"
        : variant === "secondary"
          ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          : "bg-foreground text-background hover:bg-foreground/90";

  const sizeClass =
    size === "icon"
      ? "h-9 w-9 rounded-full"
      : "h-10 px-4 py-2";

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50",
        variantClass,
        sizeClass,
        className
      )}
      {...props}
    />
  );
}
