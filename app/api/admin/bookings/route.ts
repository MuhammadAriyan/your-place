import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { errorResponse, successResponse } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const admin_id = searchParams.get('admin_id');
    const status = searchParams.get('status');
    const payment_status = searchParams.get('payment_status');
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');

    // Verify user is admin
    if (!admin_id) {
      return NextResponse.json(
        errorResponse('admin_id is required', 'MISSING_ADMIN_ID'),
        { status: 400 }
      );
    }

    const { data: admin, error: adminError } = await supabase
      .from('users')
      .select('id, role')
      .eq('id', admin_id)
      .eq('role', 'admin')
      .single();

    if (adminError || !admin) {
      return NextResponse.json(
        errorResponse('Not authorized - admin access required', 'UNAUTHORIZED'),
        { status: 403 }
      );
    }

    // Build query
    let query = supabase
      .from('bookings')
      .select(
        `
        id,
        customer_id,
        property_id,
        slot_id,
        amount,
        commission,
        status,
        payment_status,
        created_at,
        updated_at,
        users!bookings_customer_id_fk(name, phone, email),
        properties!bookings_property_id_fk(name, location, owner_id),
        slots!bookings_slot_id_fk(date, time_start, time_end)
      `
      )
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // Apply filters
    if (status) {
      if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
        return NextResponse.json(
          errorResponse('Invalid status filter', 'INVALID_STATUS'),
          { status: 400 }
        );
      }
      query = query.eq('status', status);
    }

    if (payment_status) {
      if (!['pending', 'completed', 'failed', 'refunded'].includes(payment_status)) {
        return NextResponse.json(
          errorResponse('Invalid payment_status filter', 'INVALID_PAYMENT_STATUS'),
          { status: 400 }
        );
      }
      query = query.eq('payment_status', payment_status);
    }

    const { data: bookings, error: bookingsError, count } = await query;

    if (bookingsError) {
      console.error('Bookings query error:', bookingsError);
      return NextResponse.json(
        errorResponse('Failed to fetch bookings', 'QUERY_ERROR'),
        { status: 500 }
      );
    }

    return NextResponse.json(
      successResponse({
        bookings: bookings || [],
        total: count || 0,
        limit,
        offset,
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin bookings error:', error);
    return NextResponse.json(
      errorResponse('Internal server error', 'INTERNAL_ERROR'),
      { status: 500 }
    );
  }
}
