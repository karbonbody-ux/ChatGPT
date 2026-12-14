import { NextRequest, NextResponse } from "next/server";
import { verifyTbankNotification } from "@/lib/tbank";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return new NextResponse("Bad request", { status: 400 });
  }

  if (!verifyTbankNotification(body)) {
    console.error("[payments:tbank] rejected notification: invalid signature or terminal");
    return new NextResponse("Bad token", { status: 403 });
  }

  const event = {
    provider: "tbank",
    orderId: String(body.OrderId || ""),
    paymentId: String(body.PaymentId || ""),
    status: String(body.Status || ""),
    success: body.Success === true || body.Success === "true",
    amountKopecks: Number(body.Amount || 0),
    errorCode: String(body.ErrorCode || ""),
    receivedAt: new Date().toISOString(),
  };
  if (!event.orderId || !event.paymentId || !Number.isFinite(event.amountKopecks)) {
    return new NextResponse("Invalid notification", { status: 422 });
  }

  console.info("[payments:tbank]", JSON.stringify(event));

  const sink = process.env.PAYMENT_EVENTS_WEBHOOK_URL;
  if (sink) {
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (process.env.PAYMENT_EVENTS_WEBHOOK_TOKEN) {
        headers.Authorization = `Bearer ${process.env.PAYMENT_EVENTS_WEBHOOK_TOKEN}`;
      }
      const forwarded = await fetch(sink, {
        method: "POST", headers, body: JSON.stringify(event), cache: "no-store",
      });
      if (!forwarded.ok) return new NextResponse("Event delivery failed", { status: 503 });
    } catch (error) {
      console.error("[payments:tbank] event sink failed", error);
      return new NextResponse("Event delivery failed", { status: 503 });
    }
  }

  const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
  const telegramChat = process.env.TELEGRAM_CHAT_ID;
  if (telegramToken && telegramChat && event.status === "CONFIRMED") {
    try {
      const message = [
        "Оплата KARBON BODY подтверждена",
        `Заказ: ${event.orderId}`,
        `Сумма: ${(event.amountKopecks / 100).toLocaleString("ru-RU")} ₽`,
        `Платёж Т-Банка: ${event.paymentId}`,
      ].join("\n");
      await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: telegramChat, text: message }), cache: "no-store",
      });
    } catch (error) {
      console.error("[payments:tbank] Telegram notification failed", error);
    }
  }
  return new NextResponse("OK", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
