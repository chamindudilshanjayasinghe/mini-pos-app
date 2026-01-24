"use client";

import React from "react";
import { cn } from "@/src/lib/cn";

export type ButtonVariant = "solid" | "outline" | "ghost";
export type ButtonTone = "neutral" | "primary" | "danger";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  tone?: ButtonTone;
};

const base =
  "inline-flex items-center justify-center gap-2 select-none whitespace-nowrap rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

const styles: Record<ButtonVariant, Record<ButtonTone, string>> = {
  solid: {
    neutral: "bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white",
    primary: "bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400",
    danger: "bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-400",
  },
  outline: {
    neutral:
      "border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800",
    primary:
      "border border-blue-200 text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:text-blue-200 dark:hover:bg-blue-950/40",
    danger:
      "border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-200 dark:hover:bg-red-950/40",
  },
  ghost: {
    neutral: "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
    primary: "text-blue-700 hover:bg-blue-50 dark:text-blue-200 dark:hover:bg-blue-950/40",
    danger: "text-red-600 hover:bg-red-50 dark:text-red-200 dark:hover:bg-red-950/40",
  },
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "solid", tone = "neutral", type = "button", ...props },
  ref,
) {
  return <button ref={ref} type={type} className={cn(base, styles[variant][tone], className)} {...props} />;
});

