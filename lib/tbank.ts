import { createHash, timingSafeEqual } from "node:crypto";

const apiBase = () =>
  (process.env.TBANK_API_URL || "https://rest-api-test.tinkoff.ru/v2").replace(/\/$/, "");

function makeToken(params: Record<string, unknown>, password = process.env.TBANK_PASSWORD || "") {
  const values: Record<string, string | number | boolean> = { Password: password };
  for (const [key, value] of Object.entries(params)) {
    if (key === "Token" || value === null || value === undefined || typeof value === "object") continue;
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") values[key] = value;
  }
  const source = Object.keys(values).sort().map((key) => String(values[key])).join("");
  return createHash("sha256").update(source, "utf8").digest("hex");
}

export function tbankEnabled() {
  return Boolean(process.env.TBANK_TERMINAL_KEY && process.env.TBANK_PASSWORD);
}

export function verifyTbankNotification(body: Record<string, unknown>) {
  const terminalKey = process.env.TBANK_TERMINAL_KEY || "";
  const password = process.env.TBANK_PASSWORD || "";
  if (!terminalKey || !password || body.TerminalKey !== terminalKey || typeof body.Token !== "string") return false;
  const expected = Buffer.from(makeToken(body, password), "hex");
  const received = Buffer.from(body.Token.toLowerCase(), "hex");
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export type InvoiceInput = {
  amountKopecks: number;
  orderId: string;
  description: string;
  email?: string;
  phone?: string;
};

export async function initTbankPayment(input: InvoiceInput) {
  const terminalKey = process.env.TBANK_TERMINAL_KEY;
  const password = process.env.TBANK_PASSWORD;
  const siteUrl = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  if (!terminalKey || !password) throw new Error("Т-Банк не настроен: отсутствуют серверные ключи терминала.");
  if (!siteUrl) throw new Error("Не задан SITE_URL с публичным HTTPS-адресом сайта.");

  const origin = new URL(siteUrl);
  if (process.env.NODE_ENV === "production" && origin.protocol !== "https:") {
    throw new Error("В production SITE_URL должен использовать HTTPS.");
  }

  const params: Record<string, unknown> = {
    TerminalKey: terminalKey,
    Amount: input.amountKopecks,
    OrderId: input.orderId,
    Description: input.description.slice(0, 140),
    Language: "ru",
    NotificationURL: `${siteUrl}/api/payments/tbank`,
    SuccessURL: `${siteUrl}/?payment=success&order=${encodeURIComponent(input.orderId)}`,
    FailURL: `${siteUrl}/?payment=fail&order=${encodeURIComponent(input.orderId)}`,
  };
  const payload: Record<string, unknown> = { ...params, Token: makeToken(params, password) };
  if (input.email || input.phone) {
    payload.DATA = {
      ...(input.email ? { Email: input.email } : {}),
      ...(input.phone ? { Phone: input.phone } : {}),
    };
  }

  const response = await fetch(`${apiBase()}/Init`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({})) as {
    Success?: boolean;
    PaymentURL?: string;
    PaymentId?: number | string;
    ErrorCode?: string;
    Message?: string;
    Details?: string;
  };
  if (!response.ok || !data.Success || !data.PaymentURL || !data.PaymentId) {
    throw new Error(`Т-Банк Init: ${data.ErrorCode || response.status} ${data.Message || ""} ${data.Details || ""}`.trim());
  }
  return { paymentId: String(data.PaymentId), paymentUrl: data.PaymentURL };
}
