// components/BarcodeScannerModal.tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X, Camera, Image as ImageIcon, Crop } from "@phosphor-icons/react";
import { BrowserMultiFormatReader, IScannerControls } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (result: string) => void;
}

type Mode = "camera" | "image";
type Corner = "tl" | "tr" | "bl" | "br";

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

type DragState =
  | { type: "idle" }
  | { type: "draw"; sx: number; sy: number; previousCrop: CropRect }
  | { type: "move"; sx: number; sy: number; startCrop: CropRect }
  | {
      type: "resize";
      corner: Corner;
      sx: number;
      sy: number;
      startCrop: CropRect;
    };

const DEFAULT_CROP: CropRect = { x: 0.05, y: 0.35, w: 0.9, h: 0.3 };
const MIN_SIZE = 0.03;
const IDLE: DragState = { type: "idle" };

// ---------- Canvas helpers ----------
function scaleCanvas(src: HTMLCanvasElement, s: number): HTMLCanvasElement {
  if (s === 1) return src;
  const out = document.createElement("canvas");
  out.width = Math.max(1, Math.round(src.width * s));
  out.height = Math.max(1, Math.round(src.height * s));
  const ctx = out.getContext("2d");
  if (!ctx) return src;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, out.width, out.height);
  return out;
}

function rotateCanvas(src: HTMLCanvasElement, deg: number): HTMLCanvasElement {
  if (deg % 360 === 0) return src;
  const rad = (deg * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const out = document.createElement("canvas");
  out.width = Math.max(1, Math.round(src.width * cos + src.height * sin));
  out.height = Math.max(1, Math.round(src.width * sin + src.height * cos));
  const ctx = out.getContext("2d");
  if (!ctx) return src;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.translate(out.width / 2, out.height / 2);
  ctx.rotate(rad);
  ctx.drawImage(src, -src.width / 2, -src.height / 2);
  return out;
}

function padCanvas(src: HTMLCanvasElement, padRatio = 0.08): HTMLCanvasElement {
  const px = Math.round(src.width * padRatio);
  const py = Math.round(src.height * padRatio);
  const out = document.createElement("canvas");
  out.width = src.width + px * 2;
  out.height = src.height + py * 2;
  const ctx = out.getContext("2d");
  if (!ctx) return src;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(src, px, py);
  return out;
}

function canvasToImage(c: HTMLCanvasElement): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = c.toDataURL("image/png");
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("فشل تحميل الصورة"));
    img.src = url;
  });
}

// ---------- Component ----------
export default function BarcodeScannerModal({
  isOpen,
  onClose,
  onScan,
}: BarcodeScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const onScanRef = useRef(onScan);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onScanRef.current = onScan;
    onCloseRef.current = onClose;
  }, [onScan, onClose]);

  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<Mode>("camera");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [crop, setCrop] = useState<CropRect>(DEFAULT_CROP);
  const [isScanningImage, setIsScanningImage] = useState(false);
  const [drag, setDrag] = useState<DragState>(IDLE);

  const buildHints = useCallback((tryHarder = false) => {
    const hints = new Map<DecodeHintType, unknown>();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.CODE_128,
      BarcodeFormat.CODE_39,
      BarcodeFormat.CODE_93,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.ITF,
      BarcodeFormat.CODABAR,
    ]);
    if (tryHarder) hints.set(DecodeHintType.TRY_HARDER, true);
    return hints;
  }, []);

  // -------- كاميرا --------
  useEffect(() => {
    if (!isOpen || mode !== "camera") return;
    let cancelled = false;

    const reader = new BrowserMultiFormatReader(buildHints(false), {
      delayBetweenScanAttempts: 100,
      delayBetweenScanSuccess: 500,
    });

    const start = async () => {
      try {
        if (!videoRef.current) return;
        setError(null);
        setReady(false);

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
          (result) => {
            if (result) {
              onScanRef.current(result.getText());
              onCloseRef.current();
            }
          },
        );

        if (cancelled) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
        setReady(true);
      } catch (e: unknown) {
        setError((e as { message?: string })?.message || "فشل في فتح الكاميرا");
      }
    };

    start();

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
      setReady(false);
    };
  }, [isOpen, mode, buildHints]);

  // -------- إعادة ضبط عند الإغلاق --------
  useEffect(() => {
    if (!isOpen) {
      setImageUrl((url) => {
        if (url) URL.revokeObjectURL(url);
        return null;
      });
      setCrop(DEFAULT_CROP);
      setMode("camera");
      setError(null);
      setReady(false);
      setDrag(IDLE);
    }
  }, [isOpen]);

  // -------- اختيار الصورة --------
  const handlePickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(URL.createObjectURL(file));
    setCrop(DEFAULT_CROP);
    setError(null);
    setReady(false);
    setMode("image");
    e.target.value = "";
  };

  // -------- إحداثيات نسبية --------
  const getRel = (clientX: number, clientY: number) => {
    const el = imageRef.current;
    if (!el) return { x: 0, y: 0 };
    const r = el.getBoundingClientRect();
    return {
      x: Math.min(Math.max((clientX - r.left) / r.width, 0), 1),
      y: Math.min(Math.max((clientY - r.top) / r.height, 0), 1),
    };
  };

  const onContainerDown = (e: React.PointerEvent) => {
    const p = getRel(e.clientX, e.clientY);
    setDrag({ type: "draw", sx: p.x, sy: p.y, previousCrop: crop });
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onCropDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    const p = getRel(e.clientX, e.clientY);
    setDrag({ type: "move", sx: p.x, sy: p.y, startCrop: { ...crop } });
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onResizeDown = (e: React.PointerEvent, corner: Corner) => {
    e.stopPropagation();
    const p = getRel(e.clientX, e.clientY);
    setDrag({
      type: "resize",
      corner,
      sx: p.x,
      sy: p.y,
      startCrop: { ...crop },
    });
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (drag.type === "idle") return;
    const p = getRel(e.clientX, e.clientY);

    if (drag.type === "draw") {
      setCrop({
        x: Math.min(drag.sx, p.x),
        y: Math.min(drag.sy, p.y),
        w: Math.abs(p.x - drag.sx),
        h: Math.abs(p.y - drag.sy),
      });
    } else if (drag.type === "move") {
      const nx = Math.min(
        Math.max(drag.startCrop.x + (p.x - drag.sx), 0),
        1 - drag.startCrop.w,
      );
      const ny = Math.min(
        Math.max(drag.startCrop.y + (p.y - drag.sy), 0),
        1 - drag.startCrop.h,
      );
      setCrop({ ...drag.startCrop, x: nx, y: ny });
    } else {
      const dx = p.x - drag.sx;
      const dy = p.y - drag.sy;
      const s = drag.startCrop;
      let { x, y, w, h } = s;

      if (drag.corner === "br") {
        w = Math.min(Math.max(s.w + dx, MIN_SIZE), 1 - s.x);
        h = Math.min(Math.max(s.h + dy, MIN_SIZE), 1 - s.y);
      } else if (drag.corner === "tl") {
        const nx = Math.min(Math.max(s.x + dx, 0), s.x + s.w - MIN_SIZE);
        const ny = Math.min(Math.max(s.y + dy, 0), s.y + s.h - MIN_SIZE);
        w = s.x + s.w - nx;
        h = s.y + s.h - ny;
        x = nx;
        y = ny;
      } else if (drag.corner === "tr") {
        const ny = Math.min(Math.max(s.y + dy, 0), s.y + s.h - MIN_SIZE);
        w = Math.min(Math.max(s.w + dx, MIN_SIZE), 1 - s.x);
        h = s.y + s.h - ny;
        y = ny;
      } else if (drag.corner === "bl") {
        const nx = Math.min(Math.max(s.x + dx, 0), s.x + s.w - MIN_SIZE);
        w = s.x + s.w - nx;
        h = Math.min(Math.max(s.h + dy, MIN_SIZE), 1 - s.y);
        x = nx;
      }
      setCrop({ x, y, w, h });
    }
  };

  const onPointerUp = () => {
    if (drag.type === "draw" && (crop.w < MIN_SIZE || crop.h < MIN_SIZE)) {
      setCrop(drag.previousCrop);
    }
    setDrag(IDLE);
  };

  // -------- المسح الفعلي (القص حقيقي على الصورة الأصلية) --------
  const scanImage = async () => {
    const img = imageRef.current;
    if (!img || !imageUrl) return;
    if (!img.naturalWidth || !img.naturalHeight) {
      setError("الصورة لم تُحمَّل بعد.");
      return;
    }
    if (crop.w < MIN_SIZE || crop.h < MIN_SIZE) {
      setError("حدد منطقة الباركود أولاً.");
      return;
    }

    setIsScanningImage(true);
    setError(null);

    try {
      // القص من أبعاد الصورة الأصلية (naturalWidth/Height) وليس من العرض المعروض
      const sx = Math.round(crop.x * img.naturalWidth);
      const sy = Math.round(crop.y * img.naturalHeight);
      const sw = Math.max(1, Math.round(crop.w * img.naturalWidth));
      const sh = Math.max(1, Math.round(crop.h * img.naturalHeight));

      const base = document.createElement("canvas");
      base.width = sw;
      base.height = sh;
      const bctx = base.getContext("2d", { willReadFrequently: true });
      if (!bctx) throw new Error("Canvas غير مدعوم");
      bctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      const padded = padCanvas(base, 0.1);
      const rot90 = rotateCanvas(base, 90);
      const rot180 = rotateCanvas(base, 180);
      const rot270 = rotateCanvas(base, 270);

      const candidates: HTMLCanvasElement[] = [
        scaleCanvas(base, 2),
        scaleCanvas(base, 3),
        scaleCanvas(padded, 2),
        scaleCanvas(rot90, 2),
        scaleCanvas(rot270, 2),
        scaleCanvas(base, 4),
        base,
        scaleCanvas(rot180, 2),
        scaleCanvas(padded, 3),
        scaleCanvas(rot90, 3),
      ];

      const configs = [false, true]; // عادي / دقيق

      let decoded: string | null = null;

      for (let i = 0; i < candidates.length && !decoded; i++) {
        const image = await canvasToImage(candidates[i]);
        for (const tryHarder of configs) {
          try {
            const reader = new BrowserMultiFormatReader(buildHints(tryHarder), {
              delayBetweenScanAttempts: 30,
              delayBetweenScanSuccess: 50,
            });
            const result = await reader.decodeFromImageElement(image);
            decoded = result.getText();
            break;
          } catch {
            // silent
          }
        }
      }

      if (!decoded) {
        setError(
          "لم يتم العثور على باركود في المنطقة المحددة. جرّب توسيع الإطار قليلاً.",
        );
        return;
      }

      onScanRef.current(decoded);
      onCloseRef.current();
    } catch (e) {
      console.error(e);
      setError("حدث خطأ أثناء معالجة الصورة.");
    } finally {
      setIsScanningImage(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg rounded-2xl bg-qsolar-bg p-4 shadow-xl max-h-[95vh] overflow-y-auto">
        {/* الرأس */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-h3 font-bold text-qsolar-text">
            {mode === "camera" ? "مسح الباركود" : "حدد الباركود في الصورة"}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-qsolar-muted hover:bg-qsolar-surface"
            aria-label="إغلاق"
          >
            <X size={24} />
          </button>
        </div>

        {/* تبديل الوضع */}
        <div className="mb-3 grid grid-cols-2 gap-2 rounded-xl bg-qsolar-surface p-1">
          <button
            onClick={() => {
              setMode("camera");
              setError(null);
            }}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-body-sm transition ${
              mode === "camera"
                ? "bg-qsolar-bg text-qsolar-text shadow"
                : "text-qsolar-muted"
            }`}
          >
            <Camera size={18} />
            الكاميرا
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-body-sm transition ${
              mode === "image"
                ? "bg-qsolar-bg text-qsolar-text shadow"
                : "text-qsolar-muted"
            }`}
          >
            <ImageIcon size={18} />
            من صورة
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handlePickImage}
        />

        {/* ---------- كاميرا ---------- */}
        {mode === "camera" && (
          <div className="relative h-[300px] overflow-hidden rounded-xl border-2 border-qsolar-orange/30 bg-black">
            <video
              ref={videoRef}
              className="h-full w-full object-contain"
              muted
              playsInline
            />
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute top-1/2 left-1/2 h-40 w-64 -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-white/60 shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]" />
            </div>
            {!ready && !error && (
              <div className="absolute inset-0 flex items-center justify-center text-white/70">
                جاري تشغيل الكاميرا…
              </div>
            )}
          </div>
        )}

        {/* ---------- صورة مع تحديد ---------- */}
        {mode === "image" && imageUrl && (
          <>
            <div
              className="relative select-none overflow-hidden rounded-xl border-2 border-qsolar-orange/30 bg-black touch-none"
              onPointerDown={onContainerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              <img
                ref={imageRef}
                src={imageUrl}
                alt="الصورة"
                className="block max-h-[55vh] w-full object-contain pointer-events-none"
                onLoad={() => setReady(true)}
              />

              {/* تظليل خارج الإطار */}
              <div className="pointer-events-none absolute inset-0">
                <div
                  className="absolute bg-black/50"
                  style={{
                    left: 0,
                    top: 0,
                    right: 0,
                    height: `${crop.y * 100}%`,
                  }}
                />
                <div
                  className="absolute bg-black/50"
                  style={{
                    left: 0,
                    top: `${(crop.y + crop.h) * 100}%`,
                    right: 0,
                    bottom: 0,
                  }}
                />
                <div
                  className="absolute bg-black/50"
                  style={{
                    left: 0,
                    top: `${crop.y * 100}%`,
                    width: `${crop.x * 100}%`,
                    height: `${crop.h * 100}%`,
                  }}
                />
                <div
                  className="absolute bg-black/50"
                  style={{
                    left: `${(crop.x + crop.w) * 100}%`,
                    top: `${crop.y * 100}%`,
                    right: 0,
                    height: `${crop.h * 100}%`,
                  }}
                />
              </div>

              {/* إطار القص */}
              <div
                className="absolute border-2 border-qsolar-orange cursor-move touch-none"
                style={{
                  left: `${crop.x * 100}%`,
                  top: `${crop.y * 100}%`,
                  width: `${crop.w * 100}%`,
                  height: `${crop.h * 100}%`,
                }}
                onPointerDown={onCropDown}
              >
                {(["tl", "tr", "bl", "br"] as Corner[]).map((c) => (
                  <div
                    key={c}
                    onPointerDown={(e) => onResizeDown(e, c)}
                    className={`absolute h-5 w-5 touch-none rounded-full border-2 border-white bg-qsolar-orange ${
                      c === "tl"
                        ? "-top-2.5 -left-2.5 cursor-nwse-resize"
                        : c === "tr"
                          ? "-top-2.5 -right-2.5 cursor-nesw-resize"
                          : c === "bl"
                            ? "-bottom-2.5 -left-2.5 cursor-nesw-resize"
                            : "-bottom-2.5 -right-2.5 cursor-nwse-resize"
                    }`}
                  />
                ))}
              </div>

              {isScanningImage && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent" />
                </div>
              )}
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-qsolar-border py-2 text-body-sm text-qsolar-text hover:bg-qsolar-surface"
              >
                <ImageIcon size={18} />
                صورة أخرى
              </button>
              <button
                onClick={scanImage}
                disabled={isScanningImage || !ready}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-qsolar-orange py-2 text-body-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                <Crop size={18} />
                {isScanningImage ? "جاري المسح…" : "مسح المنطقة"}
              </button>
            </div>
          </>
        )}

        {/* ---------- صورة بدون اختيار بعد ---------- */}
        {mode === "image" && !imageUrl && (
          <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-qsolar-border p-8 text-center">
            <ImageIcon size={40} className="text-qsolar-muted" />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 rounded-xl bg-qsolar-orange px-4 py-2 text-body-sm font-semibold text-white hover:opacity-90"
            >
              <Camera size={18} />
              اختيار صورة
            </button>
          </div>
        )}

        {/* الأخطاء */}
        {error && (
          <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-center text-body-sm text-red-500">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
