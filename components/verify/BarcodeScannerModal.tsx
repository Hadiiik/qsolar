"use client";

import { useState } from "react";
import { X } from "@phosphor-icons/react";
import QrScanner from "react-qr-barcode-scanner";

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (result: string) => void;
}

export default function BarcodeScannerModal({
  isOpen,
  onClose,
  onScan,
}: BarcodeScannerModalProps) {
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-qsolar-bg p-4 shadow-xl">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-h3 font-bold text-qsolar-text">مسح الباركود</h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-qsolar-muted hover:bg-qsolar-surface"
          >
            <X size={24} />
          </button>
        </div>

        {/* Scanner Area */}
        <div className="relative h-[300px] overflow-hidden rounded-xl border-2 border-qsolar-orange/30 [&_video]:h-full [&_video]:w-full [&_video]:object-cover">
          <QrScanner
            onUpdate={(_, result) => {
              if (!result) return;
              onScan(result.getText());
              onClose();
            }}
            onError={(err) => {
              setError(
                (typeof err === "string" ? err : err?.message) ||
                  "فشل في فتح الكاميرا",
              );
            }}
            videoConstraints={{
              facingMode: "environment", // الكاميرا الخلفية
            }}
          />

          {/* Overlay for better UX */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 border-2 border-white/50 rounded-lg shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]"></div>
          </div>
        </div>

        {error && (
          <p className="mt-4 text-center text-body-sm text-red-500">{error}</p>
        )}

        <p className="mt-4 text-center text-caption text-qsolar-muted">
          وجه الكاميرا نحو الباركود ليتم مسحه تلقائياً
        </p>
      </div>
    </div>
  );
}
