import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBalance extends Document {
  user: mongoose.Types.ObjectId;
  tokenCredits: number;
}

const BalanceSchema: Schema<IBalance> = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
      required: true,
    },
    tokenCredits: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true } // Assuming timestamps might be useful, though not strictly in the original schema shown
);

// Prevent overwriting the model if it's already compiled
const Balance: Model<IBalance> = mongoose.models.Balance || mongoose.model<IBalance>('Balance', BalanceSchema);

export default Balance;
