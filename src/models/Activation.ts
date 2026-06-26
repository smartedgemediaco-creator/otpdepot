import mongoose, { Schema, Document } from 'mongoose';

export type ActivationStatus =
  | 'WAITING_PAYMENT'
  | 'WAITING_FOR_CODE'
  | 'COMPLETED'
  | 'FAILED'
  | 'EXPIRED'
  | 'REFUNDED';

export interface IActivation extends Document {
  userId: mongoose.Types.ObjectId;
  provider: 'smspool' | 'fivesim' | 'smsman';
  service: string;
  country: string;
  phoneNumber: string | null;
  providerActivationId: string | null;
  providerCostUSD: number;
  providerCostNGN: number;
  sellingPrice: number;
  profit: number;
  paymentReference: string;
  paymentAmount: number;
  status: ActivationStatus;
  otpCode: string | null;
  failoverAttempted: boolean;
  failoverProviders: string[];
  refundReference: string | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ActivationSchema = new Schema<IActivation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    provider: {
      type: String,
      enum: ['smspool', 'fivesim', 'smsman'],
      required: true,
    },
    service: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    country: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      default: null,
    },
    providerActivationId: {
      type: String,
      default: null,
    },
    providerCostUSD: {
      type: Number,
      required: true,
    },
    providerCostNGN: {
      type: Number,
      required: true,
    },
    sellingPrice: {
      type: Number,
      required: true,
    },
    profit: {
      type: Number,
      required: true,
    },
    paymentReference: {
      type: String,
      required: true,
      unique: true,
    },
    paymentAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: [
        'WAITING_PAYMENT',
        'WAITING_FOR_CODE',
        'COMPLETED',
        'FAILED',
        'EXPIRED',
        'REFUNDED',
      ],
      default: 'WAITING_PAYMENT',
    },
    otpCode: {
      type: String,
      default: null,
    },
    failoverAttempted: {
      type: Boolean,
      default: false,
    },
    failoverProviders: {
      type: [String],
      default: [],
    },
    refundReference: {
      type: String,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

ActivationSchema.index({ userId: 1, createdAt: -1 });
ActivationSchema.index({ status: 1 });
ActivationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Activation =
  mongoose.models.Activation ??
  mongoose.model<IActivation>('Activation', ActivationSchema);
