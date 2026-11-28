export function defaultGreeting(a: {
  name: string;
  assistant_name?: string | null;
  business_name?: string | null;
}) {
  const who = (a.assistant_name || a.name).trim();
  const biz = (a.business_name || "").trim();
  return biz
    ? `Hi! I'm ${who}, the AI assistant for ${biz}. How can I help you today?`
    : `Hi! I'm ${who}, an AI assistant. How can I help you today?`;
}