import { NextResponse } from "next/server";
import { supabase_server } from "@/lib/supabase-server";
import { decodeJWT } from "@/server/jwt"; // تأكد من المسار الصحيح

export async function POST(req: Request) {
  try {
    // 1. استخراج التوكن من الكوكيز
    const cookieHeader = req.headers.get("cookie") || "";
    const jwtCookie = cookieHeader
      .split("; ")
      .find((row) => row.startsWith("jwt="))
      ?.split("=")[1];

    if (!jwtCookie) {
      return NextResponse.json({ message: "غير مسجل" }, { status: 401 });
    }

    // 2. فك التشفير لمعرفة معرف المستخدم المرتبط بالكود
    const payload = decodeJWT(jwtCookie);
    
    if (
      !payload ||
      typeof payload !== "object" ||
      !("userId" in payload) ||
      typeof payload.userId !== "string" ||
      !payload.userId
    ) {
       return NextResponse.json({ message: "توكن غير صالح" }, { status: 401 });
    }

    const userId = payload.userId;

    // 3. تحديث قاعدة البيانات: إلغاء التفعيل ومسح البصمة
    // نستخدم userId لتحديد السجل بدقة
    const { error: updateError } = await supabase_server
      .from("qsolar_activations")
      .update({
        is_active: false,
        fingerprint: null, // مسح بصمة الجهاز
        used_at: null      // اختياري: إعادة تعيين تاريخ الاستخدام
      })
      .eq("id", userId);

    if (updateError) {
      console.error("Logout DB Error:", updateError);
      // حتى لو فشل التحديث في القاعدة، سنقوم بإنهاء الجلسة محلياً
    }

    // 4. إنشاء استجابة وحذف الكوكي
    const response = NextResponse.json({ success: true });

    response.cookies.set("jwt", "", {
      httpOnly: true,
      sameSite: "strict",
      expires: new Date(0), 
      path: "/",
    });

    return response;

  } catch (err) {
    console.error("Logout Critical Error:", err);
    // في حال حدوث خطأ، نحذف الكوكي أيضاً لضمان خروج المستخدم
    const response = NextResponse.json({ message: "حدث خطأ أثناء الخروج" }, { status: 500 });
    response.cookies.set("jwt", "", {
      httpOnly: true,
      expires: new Date(0),
      path: "/",
    });
    return response;
  }
}