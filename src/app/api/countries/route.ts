import { NextResponse } from 'next/server';
import { SUPPORTED_COUNTRIES } from '@/lib/services';

export async function GET() {
  return NextResponse.json({ countries: SUPPORTED_COUNTRIES });
}
