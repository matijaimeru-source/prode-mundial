import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "green"
    | "blue"
    | "red"
    | "yellow"
    | "gray"
    | "purple"
    | "exact"
    | "outcome"
    | "wrong"
    | "pending";
  size?: "sm" | "md";
}

export function Badge({
  className,
  variant = "gray",
  size = "sm",
  children,
  ...props
}: BadgeProps) {
  const variants = {
    green: "bg-green-100 text-green-800 border border-green-200",
    blue: "bg-blue-100 text-blue-800 border border-blue-200",
    red: "bg-red-100 text-red-800 border border-red-200",
    yellow: "bg-amber-100 text-amber-800 border border-amber-200",
    gray: "bg-gray-100 text-gray-600 border border-gray-200",
    purple: "bg-purple-100 text-purple-800 border border-purple-200",
    exact: "bg-green-100 text-green-800 border border-green-200",
    outcome: "bg-blue-100 text-blue-800 border border-blue-200",
    wrong: "bg-red-100 text-red-800 border border-red-200",
    pending: "bg-gray-100 text-gray-600 border border-gray-200",
  };

  const sizes = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center font-medium rounded-full",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
