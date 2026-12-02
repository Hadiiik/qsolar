import { supabase_server } from "@/lib/supabase-server";
import { createJwt } from "@/server/jwt";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { code, deviceId } = await req.json();
    
    // تنظيف الكود: إزالة المسافات وتوحيد الأحرف الكبيرة
    const cleanCode = code?.trim().toUpperCase();

    if (!cleanCode || !deviceId) {
      return NextResponse.json({ message: "بيانات غير مكتملة" }, { status: 400 });
    }

    console.log(`🔍 Searching for clean code: [${cleanCode}]`);

    // استخدام ilike للبحث غير الحساس لحالة الأحرف، أو التأكد من التطابق التام بعد التنظيف
    // الأفضل هنا استخدام eq مع الكود النظيف، لكن للتأكد سنستخدم rpc أو فلتر مخصص إذا لزم الأمر
    // لكن بما أننا نظفنا الكود في السيرفر، يجب أن يطابق ما في القاعدة إذا كان مخزناً بشكل صحيح
    
    // الخطوة 1: البحث عن الكود (سنجلب كل السجلات المطابقة للكود بغض النظر عن الحالة باستخدام ilike)
    const { data: activations, error } = await supabase_server
      .from("qsolar_activations")
      .select("*")
      .ilike("code", cleanCode) // <-- هذا هو التغيير الجوهري: بحث غير حساس لحالة الأحرف
      .limit(1);

    if (error) {
      console.error("DB Error:", error);
      return NextResponse.json({ message: "خطأ في النظام" }, { status: 500 });
    }

    if (!activations || activations.length === 0) {
      console.log("❌ Code not found at all.");
      return NextResponse.json({ message: "الكود غير صحيح" }, { status: 400 });
    }

    const activation = activations[0];

    // الخطوة 2: التحقق من الحالة
    if (activation.is_active) {
      console.log("⛔ Code is already used.");
      return NextResponse.json({ message: "الكود غير صحيح" }, { status: 400 });
    }

    console.log("✅ Valid code found. Activating...");

    // الخطوة 3: التحديث
    const { error: updateError } = await supabase_server
      .from("qsolar_activations")
      .update({ 
        is_active: true,
        fingerprint: deviceId,
        used_at: new Date().toISOString()
      })
      .eq("id", activation.id);

    if (updateError) {
      console.error("Update Error:", updateError);
      return NextResponse.json({ message: "فشل في التفعيل" }, { status: 500 });
    }

    // الخطوة 4: إنشاء JWT
    const token =  createJwt({
      userId: activation.id,
      accountName: activation.account_name,
      code: activation.code, // نستخدم الكود الأصلي من القاعدة
      fingerprint: deviceId,
    });

    if (!token) {
      console.error("JWT Error: Failed to create token");
      return NextResponse.json({ message: "فشل في التفعيل" }, { status: 500 });
    }

    const response = NextResponse.json({ success: true });
    
    response.cookies.set("jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 30 * 24,
      path: "/",
    });

    return response;

  } catch (err) {
    console.error("Critical Error:", err);
    return NextResponse.json({ message: "حدث خطأ غير متوقع" }, { status: 500 });
  }
}
//