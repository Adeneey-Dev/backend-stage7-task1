import {
  Injectable,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Transaction, TransactionStatus } from './schemas/transaction.schema';
import axios, { AxiosError } from 'axios';
import * as crypto from 'crypto';

interface PaystackInitiateResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data: {
    status: string;
    reference: string;
    amount: number;
    paid_at: string | null;
    channel: string;
    currency: string;
  };
}

interface PaystackWebhookData {
  reference: string;
  paid_at: string;
  channel: string;
}

interface PaystackWebhookPayload {
  event: string;
  data: PaystackWebhookData;
}

interface PaystackErrorResponse {
  message: string;
  status: boolean;
}

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Transaction.name) private transactionModel: Model<Transaction>,
  ) {}

  async initiatePayment(amount: number, email: string) {
    if (!amount || amount < 100) {
      throw new BadRequestException('Amount must be at least 100 kobo (1 NGN)');
    }

    const reference = `TXN_${Date.now()}_${Math.floor(Math.random() * 1000000)}`;

    // Check for existing pending transaction (idempotency)
    const existingTransaction = await this.transactionModel.findOne({
      email,
      amount,
      status: 'pending',
    });

    if (existingTransaction) {
      return {
        reference: existingTransaction.reference,
        authorization_url: existingTransaction.authorization_url,
      };
    }

    try {
      const response = await axios.post<PaystackInitiateResponse>(
        'https://api.paystack.co/transaction/initialize',
        {
          email,
          amount,
          reference,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            'Content-Type': 'application/json',
          },
        },
      );

      if (!response.data.status) {
        throw new BadRequestException(response.data.message);
      }

      const transaction = new this.transactionModel({
        reference,
        amount,
        email,
        status: 'pending' as TransactionStatus,
        authorization_url: response.data.data.authorization_url,
      });

      await transaction.save();

      return {
        reference,
        authorization_url: response.data.data.authorization_url,
      };
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<PaystackErrorResponse>;
        if (axiosError.response?.data?.message) {
          throw new BadRequestException(axiosError.response.data.message);
        }
      }

      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new InternalServerErrorException('Payment initiation failed');
    }
  }

  async handleWebhook(payload: unknown, signature: string): Promise<void> {
    // Type guard to check if payload is valid
    const isPaystackPayload = (
      data: unknown,
    ): data is PaystackWebhookPayload => {
      if (typeof data !== 'object' || data === null) return false;
      const obj = data as Record<string, unknown>;
      if (typeof obj.event !== 'string') return false;
      if (typeof obj.data !== 'object' || obj.data === null) return false;
      const dataObj = obj.data as Record<string, unknown>;
      return typeof dataObj.reference === 'string';
    };

    if (!isPaystackPayload(payload)) {
      throw new BadRequestException('Invalid webhook payload structure');
    }

    // Verify webhook signature
    const hash = crypto
      .createHmac('sha512', process.env.PAYSTACK_WEBHOOK_SECRET || '')
      .update(JSON.stringify(payload))
      .digest('hex');

    if (hash !== signature) {
      throw new BadRequestException('Invalid webhook signature');
    }

    if (payload.event === 'charge.success') {
      await this.transactionModel.updateOne(
        { reference: payload.data.reference },
        {
          status: 'success' as TransactionStatus,
          paid_at: new Date(payload.data.paid_at),
          channel: payload.data.channel,
        },
      );
    } else if (payload.event === 'charge.failed') {
      await this.transactionModel.updateOne(
        { reference: payload.data.reference },
        { status: 'failed' as TransactionStatus },
      );
    }
  }

  async getTransactionStatus(reference: string, refresh: boolean = false) {
    const transaction = await this.transactionModel.findOne({ reference });
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (refresh || transaction.status === 'pending') {
      try {
        const response = await axios.get<PaystackVerifyResponse>(
          `https://api.paystack.co/transaction/verify/${reference}`,
          {
            headers: {
              Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            },
          },
        );

        if (response.data.status && response.data.data) {
          const data = response.data.data;

          // Update transaction status with proper type casting
          transaction.status = data.status as TransactionStatus;
          if (data.paid_at) {
            transaction.paid_at = new Date(data.paid_at);
          }
          transaction.channel = data.channel;

          await transaction.save();
        }
      } catch {
        // Prefix with underscore to indicate it's intentionally unused
        console.warn('Failed to verify transaction with Paystack');
      }
    }

    return {
      reference: transaction.reference,
      status: transaction.status,
      amount: transaction.amount,
      email: transaction.email,
      paid_at: transaction.paid_at,
      channel: transaction.channel,
      authorization_url: transaction.authorization_url,
    };
  }

  // Add method to get user transactions
  async getUserTransactions(email: string) {
    return await this.transactionModel
      .find({ email })
      .sort({ createdAt: -1 })
      .exec();
  }
}
