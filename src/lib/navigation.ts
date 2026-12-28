export function internalDestination(value: string | null | undefined, fallback = "/dashboard") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u0020]/.test(value)) return fallback;
  try {
    const url = new URL(value, "https://jurnalku.invalid");
    return url.origin === "https://jurnalku.invalid" ? url.pathname + url.search + url.hash : fallback;
  } catch { return fallback; }
}
