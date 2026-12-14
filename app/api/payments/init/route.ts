import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { initTbankPayment, tbankEnabled } from "@/lib/tbank";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SERVICES = new Set([
  "construction", "design", "project", "supervision", "materials", "additional-work", "other",
]);

function authorized(request: NextRequest) {
  const expected = process.env.PAYMENTS_ADMIN_TOKEN || "";
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
  return Boolean(expected && supplied && supplied.length === expected.length &&
    Buffer.from(supplied).equals(Buffer.from(expected)));
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!tbankEnabled()) return NextResponse.json({ error: "Т-Банк не настроен на сервере." }, { status: 503 });

  try {
    const body = await request.json() as {
      service?: string; amountRub?: number; description?: string;
      customerEmail?: string; customerPhone?: string;
    };
    if (!body.service || !SERVICES.has(body.service)) {
      return NextResponse.json({ error: "Укажите допустимый тип услуги." }, { status: 422 });
    }
    const amountRub = Number(body.amountRub);
    if (!Number.isFinite(amountRub) || amountRub < 1 || amountRub > 100_000_000 ||
        Math.round(amountRub * 100) !== amountRub * 100) {
      return NextResponse.json({ error: "Некорректная сумма платежа." }, { status: 422 });
    }
    const description = String(body.description || "").trim();
    if (description.length < 3 || description.length > 140) {
      return NextResponse.json({ error: "Назначение платежа должно содержать от 3 до 140 символов." }, { status: 422 });
    }
    const customerEmail = body.customerEmail ? String(body.customerEmail).trim().slice(0, 120) : "";
    const customerPhone = body.customerPhone ? String(body.customerPhone).trim().slice(0, 20) : "";
    if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return NextResponse.json({ error: "Некорректный email покупателя." }, { status: 422 });
    }

    const orderId = `KB-${Date.now().toString(36)}-${randomBytes(5).toString("hex")}`.slice(0, 50);
    const payment = await initTbankPayment({
      amountKopecks: Math.round(amountRub * 100), orderId, description,
      email: customerEmail || undefined, phone: customerPhone || undefined,
    });
    return NextResponse.json({
      ok: true, orderId, service: body.service, amountRub,
      paymentId: payment.paymentId, paymentUrl: payment.paymentUrl,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[payments:init]", error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Не удалось создать платёж.",
    }, { status: 502 });
  }
}
