import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { errorResponse, successResponse } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const property_id = searchParams.get('property_id');
    const date = searchParams.get('date'); // YYYY-MM-DD
    const date_from = searchParams.get('date_from'); // YYYY-MM-DD
    const date_to = searchParams.get('date_to'); // YYYY-MM-DD

    // Validate input
    if (!property_id) {
      return NextResponse.json(
        errorResponse('property_id is required', 'MISSING_PARAM'),
        { status: 400 }
      );
    }

    // Verify property exists and is active
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('id, status')
      .eq('id', property_id)
      .eq('status', 'active')
      .single();

    if (propertyError || !property) {
      return NextResponse.json(
        errorResponse('Property not found or inactive', 'PROPERTY_NOT_FOUND'),
        { status: 404 }
      );
    }

    // Build query
    let query = supabase
      .from('slots')
      .select('*')
      .eq('property_id', property_id)
      .eq('status', 'available')
      .order('date', { ascending: true })
      .order('time_start', { ascending: true });

    // Apply date filters
    if (date) {
      query = query.eq('date', date);
    } else {
      if (date_from) {
        query = query.gte('date', date_from);
      }
      if (date_to) {
        query = query.lte('date', date_to);
      }
    }

    const { data: slots, error: slotsError } = await query;

    if (slotsError) {
      return NextResponse.json(
        errorResponse('Failed to fetch slots', 'QUERY_ERROR'),
        { status: 500 }
      );
    }

    return NextResponse.json(
      successResponse({
        slots: slots || [],
        count: slots?.length || 0,
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch slots error:', error);
    return NextResponse.json(
      errorResponse('Internal server error', 'INTERNAL_ERROR'),
      { status: 500 }
    );
  }
}
