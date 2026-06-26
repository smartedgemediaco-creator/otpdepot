import { NextResponse } from 'next/server';
import { SUPPORTED_SERVICES } from '@/lib/services';

export async function GET() {
  return NextResponse.json({ services: SUPPORTED_SERVICES });
}
