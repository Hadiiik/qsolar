"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Warning } from "@phosphor-icons/react";

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmSheet({
  open,
  title,
  message,
  confirmLabel = "تأكيد",
  destructive = false,
  onConfirm,
  onClose,
}: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      {/* Portal يضمن ظهور المودال فوق كل شيء */}
      <Dialog.Portal>
        {/* Overlay */}
        <Dialog.Overlay
          className="fixed inset-0 z-[100] bg-black/60 data-[state=open]:animate-in data-[state=closed]:animate-out"
          onClick={onClose}
        />

        {/* Content */}
        <Dialog.Content
          onClick={(e) => e.stopPropagation()}
          className="fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] left-4 right-4 z-[101] mx-auto max-w-md rounded-xl
                     bg-qsolar-surface-2 border border-qsolar-border-strong
                     p-4 space-y-4
                     data-[state=open]:animate-slide-up data-[state=closed]:animate-slide-down
                     focus:outline-none"
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0
                          ${destructive ? "bg-qsolar-red/15" : "bg-qsolar-yellow/15"}`}
            >
              <Warning
                size={20}
                weight="fill"
                className={
                  destructive ? "text-qsolar-red" : "text-qsolar-yellow"
                }
              />
            </div>
            <div className="flex-1">
              <Dialog.Title className="text-h3 text-qsolar-text">
                {title}
              </Dialog.Title>
              <Dialog.Description className="text-body-sm text-qsolar-text-secondary mt-1 leading-relaxed">
                {message}
              </Dialog.Description>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 rounded-md bg-white/5 text-qsolar-text
                         active:scale-[0.98] transition-transform duration-150
                         focus-visible:ring-2 focus-visible:ring-qsolar-orange
                         touch-manipulation"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className={`flex-1 h-12 rounded-md font-semibold text-qsolar-text
                          active:scale-[0.98] transition-transform duration-150
                          focus-visible:ring-2 focus-visible:ring-offset-2
                          focus-visible:ring-offset-qsolar-surface-2
                          touch-manipulation
                          ${
                            destructive
                              ? "bg-qsolar-red focus-visible:ring-qsolar-red"
                              : "bg-qsolar-orange text-qsolar-bg focus-visible:ring-qsolar-orange"
                          }`}
            >
              {confirmLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
