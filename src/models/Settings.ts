import mongoose, { Schema, Document } from 'mongoose';

export interface IProviderConfig {
  name: string;
  enabled: boolean;
  profitMultiplier: number;
  minProfit: number;
}

export interface ISettings extends Document {
  providers: IProviderConfig[];
  defaultProfitMultiplier: number;
  defaultMinProfit: number;
  paymentExpiryMinutes: number;
  activationExpiryMinutes: number;
  otpPollIntervalSeconds: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProviderConfigSchema = new Schema<IProviderConfig>(
  {
    name: { type: String, required: true },
    enabled: { type: Boolean, default: true },
    profitMultiplier: { type: Number, default: 0.5 },
    minProfit: { type: Number, default: 500 },
  },
  { _id: false }
);

const SettingsSchema = new Schema<ISettings>(
  {
    providers: {
      type: [ProviderConfigSchema],
      default: [
        { name: 'smspool', enabled: true, profitMultiplier: 0.5, minProfit: 500 },
        { name: 'fivesim', enabled: true, profitMultiplier: 0.5, minProfit: 500 },
        { name: 'smsman', enabled: true, profitMultiplier: 0.5, minProfit: 500 },
      ],
    },
    defaultProfitMultiplier: { type: Number, default: 0.5 },
    defaultMinProfit: { type: Number, default: 500 },
    paymentExpiryMinutes: { type: Number, default: 5 },
    activationExpiryMinutes: { type: Number, default: 15 },
    otpPollIntervalSeconds: { type: Number, default: 5 },
  },
  { timestamps: true }
);

export const Settings =
  mongoose.models.Settings ?? mongoose.model<ISettings>('Settings', SettingsSchema);
