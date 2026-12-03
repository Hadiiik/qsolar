import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import BottomNav from "@/components/layout/BottomNav";
import BottomBounce from "@/components/ui/BottomBounce";
import PullToRefresh from "@/components/ui/PullToRefresh";
import { decodeJWT } from "@/server/jwt"; 
import { OfflineWarmer } from "@/components/ui/OfflineWarmer";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 1. جلب الكوكيز من السيرفر
  const cookieStore = cookies();
  const jwtToken = cookieStore.get("jwt")?.value;

  // 2. التحقق من وجود التوكن
  if (!jwtToken) {
    redirect("/log-in");
  }

  // 3. فك التشفير والتحقق من المحتوى
  try {
    const payload = decodeJWT(jwtToken);

    // التحقق من أن البيانات صالحة وتحتوي على كود تفعيل
    if (!payload || typeof payload === "string" || !payload.code) {
    redirect("/log-in");
    }

    // (اختياري) يمكنك هنا تخزين البيانات في Context إذا احتجت لها في الصفحات الفرعية
    // لكن وجود التوكن الصالح يكفي للسماح بالدخول
  } catch (error) {
    // في حال كان التوكن تالفاً أو غير صالح
    redirect("/log-in");
  }

  return (
    <>
      <OfflineWarmer />
      {/* <PullToRefresh threshold={100} maxPull={200}> */}
        {/* <BottomBounce maxBounce={120}> */}
          <main
            className="min-h-dvh bg-qsolar-bg"
            style={{
              paddingBottom: "calc(var(--nav-height) + var(--safe-bottom))",
            }}
          >
            {children}
          </main>
        {/* </BottomBounce> */}
      {/* </PullToRefresh> */}
      <BottomNav />
    </>
  );
}
