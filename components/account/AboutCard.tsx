import Image from "next/image";
import { Heart } from "@phosphor-icons/react/dist/ssr";

export function AboutCard() {
  return (
    <div className="flex flex-col items-center justify-center space-y-6 py-8">
      {/* الشعار النصي */}
      <div className="text-4xl font-extrabold tracking-wide select-none">
        <span className="text-qsolar-orange">Q</span>
        <span className="text-white">solar</span>
      </div>

      {/* روابط المعلومات */}
      <div className="flex items-center gap-4 text-sm text-qsolar-text-secondary">
        <a
          href="/privacy"
          className="hover:text-qsolar-orange transition-colors"
        >
          الخصوصية
        </a>
        <span className="w-1 h-1 rounded-full bg-qsolar-muted"></span>
        <a href="/terms" className="hover:text-qsolar-orange transition-colors">
          الشروط
        </a>
        <span className="w-1 h-1 rounded-full bg-qsolar-muted"></span>
        <a
          href="/support"
          className="hover:text-qsolar-orange transition-colors"
        >
          الدعم
        </a>
      </div>

      {/* حقوق الملكية والشركة الأم */}
      <a
        href="https://qaddour-group.vercel.app"
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
      >
        <div className="relative w-6 h-6 shrink-0">
          <Image
            src="/qaddourgrouplogo.png"
            alt="Qaddour Group Logo"
            fill
            className="object-contain"
          />
        </div>
        <span className="text-xs font-medium text-white tracking-wide">
          A Qaddour Group Enterprises Product
        </span>
      </a>
    </div>
  );
}
