export function deviceLabel(userAgent: string | null): string {
  if (!userAgent) return "Perangkat tidak dikenal";
  if (/iPhone|iPad/i.test(userAgent)) return "Safari di iOS";
  if (/Android/i.test(userAgent)) return "Chrome di Android";
  if (/Firefox/i.test(userAgent)) return "Firefox";
  if (/Edg\//.test(userAgent)) return "Edge";
  if (/Chrome/i.test(userAgent)) return "Chrome";
  return "Browser lain";
}
