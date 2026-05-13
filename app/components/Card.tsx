import type { HTMLAttributes } from "react";

export function Card({
  className = "",
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-3xl border border-zinc-700 bg-zinc-950/40 p-5 ${className}`}
      {...rest}
    />
  );
}
