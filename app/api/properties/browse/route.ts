import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { errorResponse, successResponse } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const location = searchParams.get('location');
    const price_min = searchParams.get('price_min');
    const price_max = searchParams.get('price_max');
    const date = searchParams.get('date'); // YYYY-MM-DD for availability check
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build query for active properties
    let query = supabase
      .from('properties')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // Apply location filter
    if (location) {
      query = query.ilike('location', `%${location}%`);
    }

    // Apply price filters
    if (price_min) {
      const minPrice = parseFloat(price_min);
      if (isNaN(minPrice)) {
        return NextResponse.json(
          errorResponse('Invalid price_min', 'INVALID_PRICE'),
          { status: 400 }
        );
      }
      query = query.gte('price_per_slot', minPrice);
    }

    if (price_max) {
      const maxPrice = parseFloat(price_max);
      if (isNaN(maxPrice)) {
        return NextResponse.json(
          errorResponse('Invalid price_max', 'INVALID_PRICE'),
          { status: 400 }
        );
      }
      query = query.lte('price_per_slot', maxPrice);
    }

    const { data: properties, error: propertiesError, count } = await query;

    if (propertiesError) {
      return NextResponse.json(
        errorResponse('Failed to fetch properties', 'QUERY_ERROR'),
        { status: 500 }
      );
    }

    // If date is provided, check slot availability for each property
    let enrichedProperties = properties || [];

    if (date) {
      enrichedProperties = await Promise.all(
        enrichedProperties.map(async (property) => {
          const { data: slots } = await supabase
            .from('slots')
            .select('id')
            .eq('property_id', property.id)
            .eq('date', date)
            .eq('status', 'available')
            .limit(1);

          return {
            ...property,
            has_available_slots_on_date: (slots?.length || 0) > 0,
          };
        })
      );
    }

    return NextResponse.json(
      successResponse({
        properties: enrichedProperties,
        total: count || 0,
        limit,
        offset,
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Browse properties error:', error);
    return NextResponse.json(
      errorResponse('Internal server error', 'INTERNAL_ERROR'),
      { status: 500 }
    );
  }
}
