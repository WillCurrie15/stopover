import { NextRequest, NextResponse } from 'next/server';
import { getDuffel } from '@/lib/duffel';

export interface StaysSearchBody {
  check_in_date: string;   // YYYY-MM-DD
  check_out_date: string;  // YYYY-MM-DD
  rooms: number;
  guests: Array<{ type: 'adult'; age?: number } | { type: 'child'; age: number }>;
  location: {
    latitude: number;
    longitude: number;
    radius: number;        // km, e.g. 5
  };
}

export async function POST(req: NextRequest) {
  try {
    const body: StaysSearchBody = await req.json();

    const response = await getDuffel().stays.search({
      check_in_date: body.check_in_date,
      check_out_date: body.check_out_date,
      rooms: body.rooms,
      guests: body.guests,
      location: {
        radius: body.location.radius,
        geographic_coordinates: {
          latitude: body.location.latitude,
          longitude: body.location.longitude,
        },
      },
    });

    const results = response.data.results.map((r) => ({
      id: r.id,
      accommodation: {
        id: r.accommodation.id,
        name: r.accommodation.name,
        rating: r.accommodation.ratings?.[0],
        location: r.accommodation.location,
        photos: r.accommodation.photos?.slice(0, 3).map((p) => p.url),
        amenities: r.accommodation.amenities?.slice(0, 6).map((a) => a.type),
      },
      cheapest_rate: r.cheapest_rate_total_amount
        ? {
            total_amount: r.cheapest_rate_total_amount,
            total_currency: r.cheapest_rate_currency,
          }
        : null,
      check_in_date: body.check_in_date,
      check_out_date: body.check_out_date,
    }));

    return NextResponse.json({ results });
  } catch (err: unknown) {
    console.error('[stays/search]', err);
    const message = err instanceof Error ? err.message : 'Stays search failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
