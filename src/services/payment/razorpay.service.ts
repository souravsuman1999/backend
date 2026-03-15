import Razorpay from 'razorpay';
import crypto from 'node:crypto';
import { config } from '../../config/index.js';
import { InternalServerError, BadRequestError } from '../../errors/AppError.js';

let razorpayInstance: Razorpay | null = null;

function getClient(): Razorpay {
  if (!config.razorpay.keyId || !config.razorpay.keySecret) {
    throw new InternalServerError('Razorpay is not configured');
  }
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: config.razorpay.keyId,
      key_secret: config.razorpay.keySecret,
    });
  }
  return razorpayInstance;
}

export interface CreateOrderParams {
  amount: number; // in paise (INR)
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface VerifyPaymentParams {
  orderId: string;
  paymentId: string;
  signature: string;
}

export const razorpayService = {
  async createOrder(params: CreateOrderParams): Promise<{ orderId: string; amount: number; currency: string }> {
    const client = getClient();
    const order = await client.orders.create({
      amount: params.amount,
      currency: params.currency ?? 'INR',
      receipt: params.receipt,
      notes: params.notes,
    });
    return {
      orderId: order.id,
      amount: typeof order.amount === 'string' ? parseInt(order.amount, 10) : order.amount,
      currency: order.currency,
    };
  },

  verifyPayment(params: VerifyPaymentParams): boolean {
    const secret = config.razorpay.keySecret;
    if (!secret) {
      throw new InternalServerError('Razorpay secret not configured');
    }
    const body = `${params.orderId}|${params.paymentId}`;
    const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
    if (expected !== params.signature) {
      throw new BadRequestError('Invalid payment signature');
    }
    return true;
  },

  verifyWebhookSignature(payload: string, signature: string): boolean {
    const secret = config.razorpay.webhookSecret;
    if (!secret) {
      return false;
    }
    const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    return expected === signature;
  },
};
