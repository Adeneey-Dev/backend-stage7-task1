import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TransactionStatus = 'pending' | 'success' | 'failed' | 'abandoned';

@Schema({ timestamps: true })
export class Transaction extends Document {
  @Prop({ required: true, unique: true })
  reference: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  email: string;

  @Prop({ default: 'pending' })
  status: TransactionStatus;

  @Prop()
  authorization_url: string;

  @Prop()
  paid_at: Date;

  @Prop()
  channel: string;

  @Prop({ type: Object })
  metadata: any; // Optional: for storing additional data like userId
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);
