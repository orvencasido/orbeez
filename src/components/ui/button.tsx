import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { twMerge } from "tailwind-merge";
import { clsx } from "clsx";

export function Button({
  asChild = false,
  className,
  variant = "default",
  ...props
}: ComponentProps<"button"> & {
  asChild?: boolean;
  variant?: "default" | "ghost";
}) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      data-slot="button"
      className={twMerge(
        clsx(
          "focus-visible:outline-2 focus-visible:outline-offset-4 disabled:pointer-events-none",
          variant === "ghost" && "plain",
          className,
        ),
      )}
      {...props}
    />
  );
}
