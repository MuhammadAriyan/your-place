import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { errorResponse, successResponse } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const { owner_id, property_id, slots } = await request.json();

    // Validate input
    if (!owner_id || !property_id || !Array.isArray(slots) || slots.length === 0) {
      return NextResponse.json(
        errorResponse('Missing or invalid required fields', 'MISSING_FIELDS'),
        { status: 400 }
      );
    }

    // Verify owner owns this property
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('id, owner_id')
      .eq('id', property_id)
      .eq('owner_id', owner_id)
      .single();

    if (propertyError || !property) {
      return NextResponse.json(
        errorResponse('Property not found or not owned by this user', 'PROPERTY_NOT_FOUND'),
        { status: 404 }
      );
    }

    // Validate and prepare slots
    const validatedSlots = [];

    for (const slot of slots) {
      const { date, time_start, time_end } = slot;

      // Validate date format (YYYY-MM-DD)
      if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return NextResponse.json(
          errorResponse('Invalid date format. Use YYYY-MM-DD', 'INVALID_DATE'),
          { status: 400 }
        );
      }

      // Validate time format (HH:mm)
      if (!time_start || !/^\d{2}:\d{2}$/.test(time_start)) {
        return NextResponse.json(
          errorResponse('Invalid time_start format. Use HH:mm', 'INVALID_TIME'),
          { status: 400 }
        );
      }

      if (!time_end || !/^\d{2}:\d{2}$/.test(time_end)) {
        return NextResponse.json(
          errorResponse('Invalid time_end format. Use HH:mm', 'INVALID_TIME'),
          { status: 400 }
        );
      }

      // Verify time_end > time_start
      if (time_end <= time_start) {
        return NextResponse.json(
          errorResponse('time_end must be after time_start', 'INVALID_TIME_RANGE'),
          { status: 400 }
        );
      }

      validatedSlots.push({
        property_id,
        date,
        time_start,
        time_end,
        status: 'available',
      });
    }

    // Insert slots (Supabase UNIQUE constraint will prevent duplicates)
    const { data: createdSlots, error: slotsError } = await supabase
      .from('slots')
      .insert(validatedSlots)
      .select();

    if (slotsError) {
      // Check if it's a duplicate error
      if (slotsError.code === '23505') {
        return NextResponse.json(
          errorResponse('Some slots already exist for these date/time combinations', 'DUPLICATE_SLOTS'),
          { status: 409 }
        );
      }
      console.error('Slots creation error:', slotsError);
      return NextResponse.json(
        errorResponse('Failed to create slots', 'CREATION_ERROR'),
        { status: 500 }
      );
    }

    return NextResponse.json(
      successResponse({
        slots: createdSlots,
        count: createdSlots?.length || 0,
        message: `${createdSlots?.length || 0} slots created successfully`,
      }),
      { status: 201 }
    );
  } catch (error) {
    console.error('Create slots error:', error);
    return NextResponse.json(
      errorResponse('Internal server error', 'INTERNAL_ERROR'),
      { status: 500 }
    );
  }
}
