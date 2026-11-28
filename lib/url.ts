export function safeUrl(u?: string | null): string {
  if (!u) return "";
  try {
    const x = new URL(u);
    return x.protocol === "http:" || x.protocol === "https:" ? x.toString() : "";
  } catch {
    return "";
  }
}