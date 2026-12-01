"use client";

import { useEffect } from "react";

type ToastProps = {
  message: string;
  open: boolean;
  onClose: () => void;
};

export default function Toast({ message, open, onClose }: ToastProps) {
  useEffect(() => {
    if (!open || !message) return;

    const timeout = window.setTimeout(onClose, 3000);
    return () => window.clearTimeout(timeout);
  }, [message, onClose, open]);

  if (!open || !message) return null;

  return (
    <div
      className="fixed top-4 inset-x-0 z-50 flex justify-center px-4 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div className="rounded-full bg-qsolar-surface-2 border border-qsolar-border-strong px-4 py-2 text-[13px] text-qsolar-text shadow-lg">
        {message}
      </div>
    </div>
  );
}
