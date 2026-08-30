import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { PaymentStatus } from "@vyra/database";
import { RewardService } from "../rewards/rewards.service";
import { MercadoPagoService, type MercadoPagoPayment } from "./mercadopago.service";

function mapMpStatus(status: string): PaymentStatus {
  switch (status) {
    case "approved":
      return "PAID";
    case "pending":
    case "in_process":
      return "PROCESSING";
    case "rejected":
      return "FAILED";
    case "cancelled":
      return "CANCELLED";
    case "refunded":
    case "charged_back":
      return "REFUNDED";
    default:
      return "PENDING";
  }
}

@Injectable()
export class OrdersService {
  constructor(
    private readonly mp: MercadoPagoService,
    private readonly rewards: RewardService,
  ) {}

  private webBaseUrl(): string {
    return process.env.APP_URL ?? process.env.WEB_ORIGIN ?? "http://localhost:3000";
  }

  async createOrder(userId: string, packId: string) {
    const pack = await prisma.pack.findUnique({ where: { id: packId } });
    if (!pack || pack.status !== "ACTIVE") {
      throw new NotFoundException("Sobre no encontrado");
    }
    const unitPrice = Number(pack.priceAmount);
    const quantity = pack.quantity ?? 1;

    const order = await prisma.order.create({
      data: {
        userId,
        status: "PENDING",
        totalAmount: unitPrice,
        currency: pack.priceCurrency,
        provider: "MERCADOPAGO",
        items: {
          create: [{ type: "PACK", refId: packId, quantity, unitPrice }],
        },
      },
      include: { items: true },
    });

    const preference = await this.mp.createPreference({
      orderId: order.id,
      title: pack.name,
      unitPrice,
      quantity: 1,
      backUrls: {
        success: `${this.webBaseUrl()}/packs/result?status=success`,
        failure: `${this.webBaseUrl()}/packs/result?status=failure`,
        pending: `${this.webBaseUrl()}/packs/result?status=pending`,
      },
      notificationUrl: `${this.webBaseUrl()}/api/v1/payments/webhook`,
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { providerOrderId: preference.id },
    });

    return { orderId: order.id, initPoint: preference.init_point };
  }

  async getOrder(userId: string, orderId: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order || order.userId !== userId) {
      throw new NotFoundException("Orden no encontrada");
    }
    return order;
  }

  async confirmOrder(userId: string, orderId: string, paymentId?: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order || order.userId !== userId) {
      throw new NotFoundException("Orden no encontrada");
    }
    if (order.status === "PAID") {
      return { status: "PAID", alreadyPaid: true };
    }

    let payment: MercadoPagoPayment | null = null;
    if (paymentId) {
      payment = await this.mp.getPayment(paymentId);
    }

    if (payment && payment.status === "approved" && payment.external_reference === orderId) {
      await this.recordPayment(orderId, payment);
      await this.markPaid(orderId);
      return { status: "PAID" };
    }

    return { status: order.status };
  }

  async handleWebhook(body: unknown): Promise<{ ok: boolean }> {
    const data = body as { data?: { id?: string | number }; id?: string | number };
    const paymentId = data?.data?.id ?? data?.id;
    if (!paymentId) {
      return { ok: true };
    }

    const payment = await this.mp.getPayment(String(paymentId));
    if (!payment || payment.status !== "approved") {
      return { ok: true };
    }
    if (!payment.external_reference) {
      return { ok: true };
    }

    const order = await prisma.order.findUnique({
      where: { id: payment.external_reference },
    });
    if (!order) {
      return { ok: true };
    }

    await this.recordPayment(order.id, payment);
    await this.markPaid(order.id);
    return { ok: true };
  }

  private async recordPayment(orderId: string, payment: MercadoPagoPayment) {
    await prisma.payment.upsert({
      where: { providerPaymentId: String(payment.id) },
      update: { status: mapMpStatus(payment.status) },
      create: {
        orderId,
        provider: "MERCADOPAGO",
        status: mapMpStatus(payment.status),
        providerPaymentId: String(payment.id),
        amount: payment.transaction_amount ?? 0,
        currency: payment.currency_id ?? "PEN",
        idempotencyKey: `mp-${payment.id}`,
      },
    });
  }

  private async markPaid(orderId: string) {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });
      if (!order || order.status === "PAID") {
        return;
      }

      await tx.order.update({ where: { id: orderId }, data: { status: "PAID" } });

      for (const item of order.items) {
        if (item.type === "PACK") {
          await this.rewards.grant(
            order.userId,
            { type: "PACK", refId: item.refId, amount: item.quantity, source: "PURCHASE" },
            tx,
          );
        }
      }
    });
  }
}
