"use client";

import React from "react";
import type { ButtonProps } from "./Button";
import { Button } from "./Button";
import { cn } from "@/src/lib/cn";

export type IconButtonProps = ButtonProps & {
  size?: "sm" | "md";
};

const sizeClasses: Record<NonNullable<IconButtonProps["size"]>, string> = {
  sm: "w-7 h-7 rounded-full",
  md: "w-10 h-10 rounded-full",
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { className, size = "sm", ...props },
  ref,
) {
  return <Button ref={ref} className={cn("p-0", sizeClasses[size], className)} {...props} />;
});

