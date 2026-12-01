import type { BrandAdapter, VerificationResult } from "../types";

const PUBLIC_KEY_PEM = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEApPOdw5sFBuVaTISFtGW6
eyEM482svT4PsJUZN9oy63QhP4CZ9I7nRqmsmL/SL+7yHffYZ84yXbdFvLJFfJ/z
6a80V5eIMBubBCF20Ada4sOI8XL6+GrFW4rcTnDifp49FZfYZhwJYwtLcwtCqIee
0r1Gjnwbdkh9EOgWCH/z84dVrVgpNgAyDEfEJL+Kx6BDem8yH1+czP/hut2fF4t6
uW8QhpendOviaXJgLpy6buGgV7zt+SDJpsTTDzf3IRpzwg82USVUSa+IlMrT78Lt
f6Suc7Q+kLLJfrD+Y3vZQWcr61q7sXGFShzP3LYJu4CjZa4afHmOaUNvZxFsx8n2
IwIDAQAB
-----END PUBLIC KEY-----`;

// دالة مساعدة لتحويل Base64 إلى ArrayBuffer
function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

// دالة مساعدة لتحويل ArrayBuffer إلى Base64
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function encryptJinkoPayload(payloadObj: object): Promise<string> {
  // 1. إعداد مفتاح RSA العام
  const pemHeader = "-----BEGIN PUBLIC KEY-----";
  const pemFooter = "-----END PUBLIC KEY-----";
  const pemContents = PUBLIC_KEY_PEM.replace(pemHeader, "").replace(pemFooter, "").replace(/\s/g, "");
  const rsaKeyBuffer = base64ToArrayBuffer(pemContents);
  
  const rsaPublicKey = await crypto.subtle.importKey(
    "spki",
    rsaKeyBuffer,
    { name: "RSA-OAEP", hash: "SHA-1" }, 
    false,
    ["encrypt"]
  );

  // 2. توليد مفتاح AES (16 بايت بدلاً من 12) و IV (12 بايت)
  const aesKeyRaw = crypto.getRandomValues(new Uint8Array(16)); // <--- التعديل هنا (16)
  const iv = crypto.getRandomValues(new Uint8Array(12));

  // 3. تشفير البيانات بـ AES-GCM
  const aesKey = await crypto.subtle.importKey(
    "raw",
    aesKeyRaw,
    { name: "AES-GCM" },
    false,
    ["encrypt"]
  );

  const encodedPayload = new TextEncoder().encode(JSON.stringify(payloadObj));
  const encryptedAesBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv, tagLength: 128 },
    aesKey,
    encodedPayload
  );

  // 4. دمج IV مع البيانات المشفرة 
  const finalAesBuffer = new Uint8Array(iv.length + encryptedAesBuffer.byteLength);
  finalAesBuffer.set(iv, 0);
  finalAesBuffer.set(new Uint8Array(encryptedAesBuffer), iv.length);
  const encryptedAesB64 = arrayBufferToBase64(finalAesBuffer.buffer);

  // 5. تشفير مفتاح AES بـ RSA-OAEP
  const encryptedRsaBuffer = await crypto.subtle.encrypt(
    { name: "RSA-OAEP" },
    rsaPublicKey,
    aesKeyRaw
  );
  const encryptedRsaB64 = arrayBufferToBase64(encryptedRsaBuffer);

  // 6. تجميع السلسلة النهائية
  const generateRandomString = (length: number) => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < length; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    return result;
  };

  const r1 = generateRandomString(8);
  const r2 = generateRandomString(5);
  const r3 = generateRandomString(3);
  const lenStr = encryptedRsaB64.length.toString().padStart(5, '0');

  return r1 + lenStr + encryptedRsaB64 + r2 + encryptedAesB64 + r3;
}

export const jinkoAdapter: BrandAdapter = {
  id: "jinko",
  name: { ar: "جينكو سولار", en: "Jinko Solar" },
  icon: "SolarPanel",
  productType: "panel",
  inputLabel: { ar: "الرقم التسلسلي", en: "Serial Number" },
  inputHint: { 
    ar: "أدخل الرقم التسلسلي (اختياري: أضف رمز الدولة بعد فاصلة، مثل SN, PL)", 
    en: "Enter Serial Number (optional: add country code after comma, e.g., SN, PL)" 
  },

  async verify(input, signal): Promise<VerificationResult> {
    const parts = input.split(",").map(p => p.trim());
    const serial = parts[0];
    const countryCode = parts[1] ? parts[1].toUpperCase() : "PL"; // سوريا كافتراضي

    const base: VerificationResult = {
      status: "error",
      brand: "Jinko Solar",
      brandId: "jinko",
      serial,
      productType: "panel",
      timestamp: Date.now(),
    };

    if (!serial) {
      return { ...base, status: "error", message: "EMPTY_SERIAL" };
    }

    try {
      // 1. تشفير البيانات (دالة غير متزامنة الآن)
      const encryptedData = await encryptJinkoPayload({ sn: serial, countryCode });

      // 2. إرسال الطلب لـ Jinko
      const response = await fetch("https://cs.jinkosolar.com/mid/api/sap/module/q", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json, text/plain, */*",
          "Origin": "https://cs.jinkosolar.com",
          "Referer": "https://cs.jinkosolar.com/",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        },
        body: JSON.stringify({ data: encryptedData }),
        signal,
      });

      const result = await response.json();

      // 3. ترجمة النتيجة
      if (result.code === "success" && result.data) {
        return {
          ...base,
          status: "success",
          model: result.data.mtype || "Unknown Model",
          grade: result.data.atwrt || "A",
          specs: {
            "تاريخ الإنتاج": result.data.pdat1 || "N/A",
            "الدولة": result.data.land1 || countryCode,
            "العميل": result.data.zkehu || "N/A",
            "رقم العميل": result.data.kunnr || "N/A",
          },
          raw: result
        };
      } else {
        return {
          ...base,
          status: "failed",
          message: "NOT_FOUND",
          raw: result
        };
      }

    } catch (err) {
      const error = err as Error;
      if (error.name === "AbortError") {
        return { ...base, status: "error", message: "ABORTED" };
      }
      console.error("Jinko Verify Error:", error);
      return { ...base, status: "error", message: "NETWORK_ERROR" };
    }
  },
};