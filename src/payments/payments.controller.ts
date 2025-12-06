import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  Headers,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post('paystack/initiate')
  @HttpCode(HttpStatus.CREATED)
  async initiatePayment(@Body() body: { amount: number; email: string }) {
    const { amount, email } = body;

    if (!amount || !email) {
      throw new BadRequestException('Amount and email are required');
    }

    const result = await this.paymentsService.initiatePayment(amount, email);

    return {
      success: true,
      message: 'Payment initiated successfully',
      data: result,
    };
  }

  @Post('paystack/webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Body() body: unknown,
    @Headers('x-paystack-signature') signature: string,
  ) {
    if (!signature) {
      throw new BadRequestException('Missing webhook signature');
    }

    await this.paymentsService.handleWebhook(body, signature);

    return { status: true };
  }

  @Get(':reference/status')
  async getTransactionStatus(
    @Param('reference') reference: string,
    @Query('refresh') refresh?: string,
  ) {
    const refreshBool = refresh === 'true';

    const transaction = await this.paymentsService.getTransactionStatus(
      reference,
      refreshBool,
    );

    return {
      success: true,
      message: 'Transaction status retrieved',
      data: transaction,
    };
  }
}
