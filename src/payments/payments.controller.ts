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
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PaymentsService } from './payments.service';

interface JwtUser {
  userId: string;
  email: string;
  name: string;
}

@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {
    console.log('[PaymentsController] Initialized');
  }

  @Post('paystack/initiate')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.CREATED)
  async initiatePayment(
    @Req() req: { user: JwtUser },
    @Body() body: { amount: number },
  ) {
    console.log('[PaymentsController] Request reached initiate payment');
    console.log('[PaymentsController] User:', req.user);
    console.log('[PaymentsController] Amount:', body.amount);

    const userEmail = req.user.email;
    const { amount } = body;

    if (!amount) {
      throw new BadRequestException('Amount is required');
    }

    const result = await this.paymentsService.initiatePayment(
      amount,
      userEmail,
    );

    console.log('[PaymentsController] Payment initiated:', result.reference);

    return {
      success: true,
      message: 'Payment initiated successfully',
      data: result,
    };
  }

  @Post('paystack/webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Body() body: any,
    @Headers('x-paystack-signature') signature: string,
  ) {
    console.log('📥 [PaymentsController] Webhook received');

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

  @Get('my-transactions')
  @UseGuards(AuthGuard('jwt'))
  async getUserTransactions(@Req() req: { user: JwtUser }) {
    console.log(
      '[PaymentsController] Getting transactions for:',
      req.user.email,
    );

    const userEmail = req.user.email;

    const transactions =
      await this.paymentsService.getUserTransactions(userEmail);

    return {
      success: true,
      data: transactions,
    };
  }
}
