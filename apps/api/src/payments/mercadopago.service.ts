import { Injectable } from "@nestjs/common";

export interface MercadoPagoPayment {
  id: number;
  status: string;
  external_reference: string | null;
  transaction_amount: number;
  currency_id: string;
  status_detail: string | null;
}

@Injectable()
export class MercadoPagoService {
  private readonly baseUrl = "https://api.mercadopago.com";

  private get accessToken(): string {
    const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!token) {
      throw new Error("MERCADOPAGO_ACCESS_TOKEN no está configurado");
    }
    return token;
  }

  async createPreference(input: {
    orderId: string;
    title: string;
    unitPrice: number;
    quantity: number;
    backUrls: { success: string; failure: string; pending: string };
    notificationUrl: string;
  }): Promise<{ id: string; init_point: string }> {
    const res = await fetch(`${this.baseUrl}/checkout/preferences`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        items: [
          {
            title: input.title,
            quantity: input.quantity,
            unit_price: input.unitPrice,
            currency_id: "PEN",
          },
        ],
        external_reference: input.orderId,
        back_urls: input.backUrls,
        auto_return: "approved",
        notification_url: input.notificationUrl,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`MercadoPago preference error: ${res.status} ${body}`);
    }

    const data = (await res.json()) as { id: string; init_point: string };
    return { id: data.id, init_point: data.init_point };
  }

  async getPayment(paymentId: string): Promise<MercadoPagoPayment | null> {
    const res = await fetch(`${this.baseUrl}/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
    });
    if (!res.ok) {
      return null;
    }
    return (await res.json()) as MercadoPagoPayment;
  }
}
