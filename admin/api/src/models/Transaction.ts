import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITransaction extends Omit<Document, 'model'> {
  user: mongoose.Types.ObjectId;
  tokenType: 'prompt' | 'completion' | 'credits';
  model?: string;
  rawAmount?: number;
  tokenValue?: number;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema: Schema<ITransaction> = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
      required: true,
    },
    tokenType: {
      type: String,
      enum: ['prompt', 'completion', 'credits'],
      required: true,
    },
    model: { type: String },
    rawAmount: Number,
    tokenValue: Number,
  },
  { timestamps: true }
);

const Transaction: Model<ITransaction> = mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema);

export default Transaction;
