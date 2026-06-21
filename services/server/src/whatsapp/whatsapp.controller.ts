import { Body, Controller, Get, Headers, HttpException, HttpStatus, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import * as crypto from 'crypto';
import { PrismaClient } from '@prisma/client';
import { WhatsappService } from './whatsapp.service';
import { parseIntent } from '../common/whatsapp-intents';

const prisma = new PrismaClient();

@ApiTags('whatsapp')
@Controller('whatsapp')
export class WhatsappController {
  constructor(private readonly wa: WhatsappService) {}

  @Get('webhook')
  verify(@Query('hub.mode') mode: string, @Query('hub.challenge') challenge: string, @Query('hub.verify_token') token: string) {
    if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
      return challenge;
    }
    throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
  }

  @Post('webhook')
  async inbound(@Body() body: any, @Headers('x-hub-signature-256') signature: string) {
    const secret = process.env.WHATSAPP_APP_SECRET || '';
    const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(JSON.stringify(body)).digest('hex');
    if (!signature || signature !== expected) {
      throw new HttpException('Invalid signature', HttpStatus.FORBIDDEN);
    }

    const entry = body.entry?.[0];
    const change = entry?.changes?.[0];
    const msg = change?.value?.messages?.[0];
    const from = msg?.from; // phone number
    const text = msg?.text?.body || '';

    if (from) {
      const customer = await prisma.customer.upsert({ where: { phone: from }, create: { phone: from }, update: {} });
      await prisma.whatsappMessage.create({ data: { direction: 'INBOUND' as any, text, customerId: customer.id } });

      const intent = parseIntent(text);
      switch (intent.type) {
        case 'STATUS': {
          const order = await prisma.order.findUnique({ where: { id: intent.orderId } });
          await this.wa.sendText(from, order ? `Order ${order.id} is ${order.status}` : 'Order not found');
          break;
        }
        case 'PAYMENT_SUBMIT': {
          await prisma.payment.upsert({
            where: { reference: intent.reference },
            create: { reference: intent.reference, amount: 0, status: 'PENDING' as any },
            update: { status: 'PENDING' as any },
          });
          await this.wa.sendText(from, `Payment reference ${intent.reference} received. We will verify shortly.`);
          break;
        }
        case 'PAYMENT_STATUS': {
          const payment = await prisma.payment.findUnique({ where: { reference: intent.reference } });
          await this.wa.sendText(from, payment ? `Payment ${intent.reference} is ${payment.status}` : 'Payment not found');
          break;
        }
        case 'RENEW': {
          await prisma.planRenewal.create({ data: { plan: intent.plan, status: 'PENDING' as any, customerId: (await prisma.customer.findUnique({ where: { phone: from } }))!.id } });
          await this.wa.sendText(from, `Renewal for plan "${intent.plan}" is created. Our team will reach out.`);
          break;
        }
        default:
          await this.wa.sendText(from, 'Sorry, I did not understand. Try: status <orderId>, payment <ref>, payment <ref> status, renew <plan>');
      }
    }

    return { status: 'ok' };
  }
}
