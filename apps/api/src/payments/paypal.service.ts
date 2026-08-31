import { Injectable, Logger } from "@nestjs/common";

export interface PayPalOrder {
  id: string;
  status: string;
  links?: { href: string; rel: string; method: string }[];
}

export interface PayPalCapture {
  id: string;
  status: string;
  custom_id?: string | null;
  customId?: string | null;
  amount?: { value: string; currency_code: string };
}

@Injectable()
export class PayPalService {
  private readonly logger = new Logger(PayPalService.name);

  private get baseUrl(): string {
    const mode = (process.env.PAYPAL_MODE ?? "sandbox").toLowerCase();
    return mode === "live"
      ? "https://api-m.paypal.com"
      : "https://api-m.sandbox.paypal.com";
  }

  private get clientId(): string | null {
    return process.env.PAYPAL_CLIENT_ID ?? null;
  }

  private get secret(): string | null {
    return process.env.PAYPAL_CLIENT_SECRET ?? null;
  }

  private isConfigured(): boolean {
    return Boolean(this.clientId && this.secret);
  }

  private async getAccessToken(): Promise<string> {
    if (!this.clientId || !this.secret) {
      throw new Error("PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET not configured");
    }
    const auth = Buffer.from(`${this.clientId}:${this.secret}`).toString("base64");
    const res = await fetch(`${this.baseUrl}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`PayPal auth error: ${res.status} ${body}`);
    }
    const data = (await res.json()) as { access_token: string };
    return data.access_token;
  }

  async createOrder(input: {
    orderId: string;
    title: string;
    amount: number;
    currency: string;
    returnUrl: string;
    cancelUrl: string;
  }): Promise<{ id: string; approveUrl: string }> {
    if (!this.isConfigured()) {
      // Fallback mocked flow for dev without credentials: return fake approve url
      this.logger.warn("PayPal not configured — returning mock order");
      return {
        id: `MOCK-${input.orderId}`,
        approveUrl: `${input.returnUrl}&mock=paypal&orderId=${input.orderId}`,
      };
    }

    const token = await this.getAccessToken();
    const res = await fetch(`${this.baseUrl}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            custom_id: input.orderId,
            description: input.title,
            amount: {
              currency_code: input.currency.toUpperCase() === "PEN" ? "USD" : input.currency.toUpperCase(),
              value: input.amount.toFixed(2),
            },
          },
        ],
        application_context: {
          return_url: input.returnUrl,
          cancel_url: input.cancelUrl,
          brand_name: "VYRA",
          user_action: "PAY_NOW",
        },
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`PayPal create order error: ${res.status} ${body}`);
    }

    const data = (await res.json()) as PayPalOrder;
    const approve = data.links?.find((l) => l.rel === "approve")?.href ?? `${input.returnUrl}`;
    return { id: data.id, approveUrl: approve };
  }

  async captureOrder(paypalOrderId: string): Promise<PayPalCapture | null> {
    if (!this.isConfigured() || paypalOrderId.startsWith("MOCK-")) {
      // mock capture => approved
      const orderId = paypalOrderId.replace("MOCK-", "");
      return {
        id: paypalOrderId,
        status: "COMPLETED",
        custom_id: orderId,
        amount: { value: "0", currency_code: "USD" },
      };
    }
    const token = await this.getAccessToken();
    // Get order first to check status
    const res = await fetch(`${this.baseUrl}/v2/checkout/orders/${paypalOrderId}/capture`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    });
    if (!res.ok) {
      const body = await res.text();
      this.logger.error(`PayPal capture error: ${res.status} ${body}`);
      return null;
    }
    const data = await res.json() as { id: string; status: string; purchase_units?: { custom_id?: string; payments?: { captures?: PayPalCapture[] } }[] };
    const capture = data.purchase_units?.[0]?.payments?.captures?.[0];
    if (capture) return capture;
    return { id: data.id, status: data.status, custom_id: data.purchase_units?.[0]?.custom_id ?? null };
  }

  async getOrder(paypalOrderId: string): Promise<PayPalOrder | null> {
    if (!this.isConfigured() || paypalOrderId.startsWith("MOCK-")) return null;
    const token = await this.getAccessToken();
    const res = await fetch(`${this.baseUrl}/v2/checkout/orders/${paypalOrderId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    return (await res.json()) as PayPalOrder;
  }
}
