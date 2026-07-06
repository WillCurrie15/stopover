import { NextRequest, NextResponse } from 'next/server';
import { getDuffel } from '@/lib/duffel';

export interface PassengerDetails {
  id: string;           // Must match offer's passenger IDs
  title: 'mr' | 'ms' | 'mrs' | 'miss' | 'dr';
  given_name: string;
  family_name: string;
  gender: 'm' | 'f';
  born_on: string;      // YYYY-MM-DD
  email: string;
  phone_number: string; // E.164 format, e.g. "+12125551234"
}

export interface BookingBody {
  selected_offers: string[];   // One or more offer IDs to combine into an order
  passengers: PassengerDetails[];
  // Payment via Duffel balance — for card use DuffelPayments component on the frontend
  payment: {
    type: 'balance';
    amount: string;
    currency: string;
  };
}

export async function POST(req: NextRequest) {
  try {
    const body: BookingBody = await req.json();

    const order = await getDuffel().orders.create({
      type: 'instant',
      selected_offers: body.selected_offers,
      passengers: body.passengers,
      payments: [body.payment],
    });

    return NextResponse.json({
      order_id: order.data.id,
      booking_reference: order.data.booking_reference,
      total_amount: order.data.total_amount,
      total_currency: order.data.total_currency,
      documents: order.data.documents,
      passengers: order.data.passengers,
      slices: order.data.slices,
    });
  } catch (err: unknown) {
    console.error('[bookings]', err);
    const message = err instanceof Error ? err.message : 'Booking failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
