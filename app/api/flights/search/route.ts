import { NextRequest, NextResponse } from 'next/server';
import type { CreateOfferRequestPassenger } from '@duffel/api/booking/OfferRequests/OfferRequestsTypes';
import { getDuffel } from '@/lib/duffel';

export interface FlightSearchBody {
  slices: Array<{
    origin: string;         // IATA airport or city code, e.g. "MEX"
    destination: string;    // e.g. "GDL"
    departure_date: string; // YYYY-MM-DD
  }>;
  adults: number;
  cabin_class: 'economy' | 'premium_economy' | 'business' | 'first';
  max_connections?: 0 | 1 | 2;
}

export async function POST(req: NextRequest) {
  try {
    const body: FlightSearchBody = await req.json();

    const passengers: CreateOfferRequestPassenger[] = Array.from(
      { length: body.adults },
      () => ({ type: 'adult' as const }),
    );

    const offerRequest = await getDuffel().offerRequests.create({
      slices: body.slices.map((s) => ({
        origin: s.origin,
        destination: s.destination,
        departure_date: s.departure_date,
        departure_time: null,
        arrival_time: null,
      })),
      passengers,
      cabin_class: body.cabin_class,
      max_connections: body.max_connections ?? 1,
      return_offers: true,
    });

    const offers = (offerRequest.data.offers ?? []).map((o) => ({
      id: o.id,
      total_amount: o.total_amount,
      total_currency: o.total_currency,
      tax_amount: o.tax_amount,
      expires_at: o.expires_at,
      owner: { iata_code: o.owner.iata_code, name: o.owner.name },
      slices: o.slices.map((s) => ({
        id: s.id,
        duration: s.duration,
        origin: {
          iata_code: s.origin.iata_code,
          name: s.origin.name,
          city_name: s.origin.type === 'airport' ? s.origin.city_name : s.origin.name,
        },
        destination: {
          iata_code: s.destination.iata_code,
          name: s.destination.name,
          city_name: s.destination.type === 'airport' ? s.destination.city_name : s.destination.name,
        },
        // Departure/arrival times live on segments, not the slice itself
        departing_at: s.segments[0]?.departing_at ?? null,
        arriving_at: s.segments[s.segments.length - 1]?.arriving_at ?? null,
        segments: s.segments.map((seg) => ({
          id: seg.id,
          marketing_carrier: {
            iata_code: seg.marketing_carrier.iata_code,
            name: seg.marketing_carrier.name,
          },
          flight_number: seg.marketing_carrier_flight_number,
          departing_at: seg.departing_at,
          arriving_at: seg.arriving_at,
          origin_terminal: seg.origin_terminal,
          destination_terminal: seg.destination_terminal,
        })),
      })),
    }));

    return NextResponse.json({
      offer_request_id: offerRequest.data.id,
      offers,
    });
  } catch (err: unknown) {
    console.error('[flights/search]', err);
    const message = err instanceof Error ? err.message : 'Flight search failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
