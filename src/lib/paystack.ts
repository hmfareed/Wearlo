import crypto from "crypto";

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || "sk_test_mock_paystack_secret_key";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export interface PaystackInitResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data?: {
    id: number;
    status: string; // 'success' | 'failed' | 'abandoned'
    reference: string;
    amount: number; // in pesewas
    currency: string;
    channel: string;
    paid_at: string;
    customer: {
      email: string;
    };
    metadata?: {
      orderId?: string;
      orderNumber?: string;
    };
  };
}

/**
 * Initialize a transaction with Paystack
 */
export async function initializePaystackPayment(params: {
  email: string;
  amount: number; // in standard units e.g. 150 GHS
  currency?: string;
  reference: string;
  orderId: string;
  orderNumber: string;
}): Promise<{ authorizationUrl: string; reference: string }> {
  const amountInKobo = Math.round(params.amount * 100);
  const currency = params.currency || "GHS";

  // Check if live/test Paystack key is configured
  const isMockMode = !PAYSTACK_SECRET_KEY || PAYSTACK_SECRET_KEY.includes("mock");

  if (isMockMode) {
    console.log(`[Paystack Mock] Initializing transaction for order ${params.orderNumber} (${params.amount} ${currency})`);
    return {
      authorizationUrl: `${APP_URL}/checkout/verify?reference=${params.reference}&mock=true`,
      reference: params.reference,
    };
  }

  try {
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: params.email,
        amount: amountInKobo,
        currency,
        reference: params.reference,
        callback_url: `${APP_URL}/checkout/verify`,
        metadata: {
          orderId: params.orderId,
          orderNumber: params.orderNumber,
        },
      }),
    });

    const data: PaystackInitResponse = await res.json();
    if (!data.status || !data.data) {
      throw new Error(data.message || "Failed to initialize Paystack transaction.");
    }

    return {
      authorizationUrl: data.data.authorization_url,
      reference: data.data.reference,
    };
  } catch (err: any) {
    console.error("Paystack Init Error:", err);
    throw err;
  }
}

/**
 * Verify a transaction directly with Paystack API
 */
export async function verifyPaystackPayment(
  reference: string
): Promise<{ success: boolean; amount: number; channel?: string; paidAt?: Date }> {
  const isMockMode = !PAYSTACK_SECRET_KEY || PAYSTACK_SECRET_KEY.includes("mock");

  if (isMockMode) {
    console.log(`[Paystack Mock] Verified reference: ${reference}`);
    return {
      success: true,
      amount: 150,
      channel: "card",
      paidAt: new Date(),
    };
  }

  try {
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const data: PaystackVerifyResponse = await res.json();

    if (data.status && data.data && data.data.status === "success") {
      return {
        success: true,
        amount: data.data.amount / 100,
        channel: data.data.channel,
        paidAt: data.data.paid_at ? new Date(data.data.paid_at) : new Date(),
      };
    }

    return {
      success: false,
      amount: 0,
    };
  } catch (err: any) {
    console.error("Paystack Verification Error:", err);
    return {
      success: false,
      amount: 0,
    };
  }
}

/**
 * Verify HMAC SHA512 signature from Paystack webhook request
 */
export function verifyPaystackWebhookSignature(
  rawBody: string,
  signature: string
): boolean {
  if (!PAYSTACK_SECRET_KEY || !signature) return false;

  const hash = crypto
    .createHmac("sha512", PAYSTACK_SECRET_KEY)
    .update(rawBody)
    .digest("hex");

  return hash === signature;
}
