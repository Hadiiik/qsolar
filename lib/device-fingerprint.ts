import FingerprintJS from '@fingerprintjs/fingerprintjs'

let fpPromise: ReturnType<typeof FingerprintJS.load> | null = null

export const getDeviceFingerprint = async (): Promise<string> => {
  // التأكد من أن الكود يعمل في المتصفح فقط
  if (typeof window === 'undefined') return ''

  try {
    if (!fpPromise) {
      fpPromise = FingerprintJS.load()
    }
    
    const fp = await fpPromise
    const result = await fp.get()
    
    // النتيجة هي سلسلة نصية فريدة للجهاز (مثال: "a8b9c7d6...")
    return result.visitorId
  } catch (error) {
    console.error('Failed to get fingerprint:', error)
    // في حال الفشل، نعود لطريقة بديلة بسيطة أو نرمي خطأ
    return 'fallback-id-' + Math.random().toString(36).substring(2)
  }
}