export function pagination(params: URLSearchParams) {
  const page = params.get("page") ?? "1";
  const limit = params.get("limit") ?? "12";
  if (![page, limit].every(v => /^[1-9]\d{0,4}$/.test(v)) ||
      Number(page) > 10000 || Number(limit) > 50) return null;
  return { page: Number(page), limit: Number(limit) };
}

export function contactInput(body: unknown) {
  if (!body || typeof body !== "object") return null;
  const field = (key: string) => {
    const value = (body as Record<string, unknown>)[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const name = field("name");
  const email = field("email").toLowerCase();
  const subject = field("subject");
  const message = field("message");
  if (!name || name.length > 100 || subject.length > 150 ||
      /[\r\n]/.test(name + subject) || email.length > 254 ||
      !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) ||
      !message || message.length > 5000) return null;
  return { name, email, subject, message };
}
