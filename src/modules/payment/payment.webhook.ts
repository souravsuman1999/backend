import type { Request, Response } from 'express';
import { razorpayService } from '../../services/payment/index.js';
import { prisma } from '../../lib/prisma.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const paymentWebhookController = {
  handleWebhook: asyncHandler(async (req: Request, res: Response) => {
    const signature = req.headers['x-razorpay-signature'] as string;
    const rawBody = req.body as Buffer;
    if (!rawBody || !Buffer.isBuffer(rawBody)) {
      res.status(400).json({ success: false, message: 'Invalid body' });
      return;
    }
    const payload = rawBody.toString('utf8');
    if (!razorpayService.verifyWebhookSignature(payload, signature)) {
      res.status(400).json({ success: false, message: 'Invalid signature' });
      return;
    }
    const event = JSON.parse(payload) as { event: string; payload: { payment?: { entity: { id: string; order_id: string } } } };
    if (event.event === 'payment.captured') {
      const paymentId = event.payload?.payment?.entity?.id;
      const orderId = event.payload?.payment?.entity?.order_id;
      if (orderId) {
        await prisma.payment.updateMany({
          where: { razorpayOrderId: orderId },
          data: { status: 'COMPLETED', razorpayPaymentId: paymentId ?? undefined },
        });
      }
    }
    res.status(200).json({ received: true });
  }),
};
