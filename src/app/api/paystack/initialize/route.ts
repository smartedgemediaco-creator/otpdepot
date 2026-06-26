import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Activation } from '@/models/Activation';
import { getPaystackPublicKey } from '@/lib/paystack';

export async function GET() {
  return NextResponse.json({ publicKey: getPaystackPublicKey() });
}
