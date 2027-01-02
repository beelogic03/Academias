import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva("button", {
  variants: {
    variant: {
      primary: "button-primary",
      outline: "button-outline",
      white: "button-white",
      "on-image": "button-on-image",
      ghost: "button-ghost",
    },
    size: { default: "", compact: "button-compact" },
  },
  defaultVariants: { variant: "primary", size: "default" },
});

export function Button({
  asChild,
  className,
  variant,
  size,
  type,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const classes = cn(buttonVariants({ variant, size, className }));
  if (asChild) return <Slot className={classes} {...props} />;
  return <button className={classes} type={type ?? "button"} {...props} />;
}
