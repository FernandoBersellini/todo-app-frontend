import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

const variantClasses: Record<Variant, string> = {
  primary:
    "border-zinc-200 bg-zinc-100 text-zinc-900 hover:bg-white focus-visible:outline-zinc-200",
  secondary:
    "border-zinc-700 bg-transparent text-zinc-100 hover:bg-zinc-800 focus-visible:outline-zinc-500",
  danger:
    "border-red-900/60 bg-transparent text-red-300 hover:bg-red-950/40 focus-visible:outline-red-500",
};

export function Button({
  variant = "secondary",
  className = "",
  type = "button",
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex h-9 items-center justify-center rounded-xl border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${className}`}
      {...rest}
    />
  );
}
