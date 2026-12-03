// components/BarcodeScannerModal.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "@phosphor-icons/react";
import { BrowserMultiFormatReader, IScannerControls } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";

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
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    // hints لتفعيل الباركود الخطي + QR
    const hints = new Map<DecodeHintType, unknown>();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.QR_CODE,
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.CODE_128,
      BarcodeFormat.CODE_39,
      BarcodeFormat.CODE_93,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.ITF,
      BarcodeFormat.CODABAR,
      BarcodeFormat.DATA_MATRIX,
      BarcodeFormat.PDF_417,
    ]);
    hints.set(DecodeHintType.TRY_HARDER, true);

    const reader = new BrowserMultiFormatReader(hints, {
      delayBetweenScanAttempts: 100, // ms
      delayBetweenScanSuccess: 500,
    });

    const start = async () => {
      try {
        if (!videoRef.current) return;

        const controls = await reader.decodeFromConstraints(
          {
            video: {
              facingMode: { ideal: "environment" },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            },
            audio: false,
          },
          videoRef.current,
          (result, err) => {
            if (result) {
              onScan(result.getText());
              onClose();
            }
            // err يُطلق كثيراً أثناء البحث — تجاهله
          },
        );

        if (cancelled) {
          controls.stop();
          return;
        }

        controlsRef.current = controls;
        setReady(true);
      } catch (e: unknown) {
        const msg =
          (e as { message?: string })?.message || "فشل في فتح الكاميرا";
        setError(msg);
      }
    };

    start();

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
      setReady(false);
    };
  }, [isOpen, onScan, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-qsolar-bg p-4 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-h3 font-bold text-qsolar-text">مسح الباركود</h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-qsolar-muted hover:bg-qsolar-surface"
          >
            <X size={24} />
          </button>
        </div>

        <div className="relative h-[300px] overflow-hidden rounded-xl border-2 border-qsolar-orange/30 bg-black">
          {/* object-contain بدل object-cover — لا تقصّ الباركود */}
          <video
            ref={videoRef}
            className="h-full w-full object-contain"
            muted
            playsInline
          />

          {/* Overlay: إطار مسح عريض يناسب الباركود الخطي */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute top-1/2 left-1/2 h-40 w-64 -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-white/60 shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]" />
          </div>

          {!ready && !error && (
            <div className="absolute inset-0 flex items-center justify-center text-white/70">
              جاري تشغيل الكاميرا…
            </div>
          )}
        </div>

        {error && (
          <p className="mt-4 text-center text-body-sm text-red-500">{error}</p>
        )}

        <p className="mt-4 text-center text-caption text-qsolar-muted">
          وجّه الكاميرا نحو الباركود أو QR ليتم مسحه تلقائياً
        </p>
      </div>
    </div>
  );
}
