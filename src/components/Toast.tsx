"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";

interface ToastProps {
  message: string;
  type?: "success" | "error" | "info";
  onClose: () => void;
  duration?: number;
}

export function Toast({
  message,
  type = "info",
  onClose,
  duration = 4000,
}: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const styles = {
    success: "bg-green-600 text-white",
    error: "bg-red-600 text-white",
    info: "bg-gray-800 text-white",
  };

  const icons = {
    success: "✓",
    error: "✕",
    info: "ℹ",
  };

  return (
    <div
      className={cn(
        // bottom-24 on mobile to clear the fixed bottom nav (~64px), bottom-6 on sm+
        "fixed bottom-24 sm:bottom-6 left-1/2 -translate-x-1/2 z-[60]",
        "flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl",
        "animate-slide-up min-w-[240px] max-w-[90vw]",
        styles[type]
      )}
    >
      <span className="font-bold text-lg leading-none">{icons[type]}</span>
      <span className="text-sm font-medium">{message}</span>
      <button
        onClick={onClose}
        className="ml-auto opacity-75 hover:opacity-100 transition-opacity text-lg leading-none"
      >
        ×
      </button>
    </div>
  );
}

