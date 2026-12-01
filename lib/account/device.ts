export function getDeviceInfo(): string {
  if (typeof window === "undefined") return "";
  const ua = navigator.userAgent;
  const platform = navigator.platform || "غير معروف";
  const lang = navigator.language;
  return [
    `Platform: ${platform}`,
    `Language: ${lang}`,
    `UA: ${ua}`,
  ].join("\n");
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}