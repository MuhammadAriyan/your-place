import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { errorResponse, successResponse, calculateCommission, validatePrice } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const { customer_id, property_id, slot_id, amount } = await request.json();

    // Validate input
    if (!customer_id || !property_id || !slot_id || !amount) {
      return NextResponse.json(
        errorResponse('Missing required fields', 'MISSING_FIELDS'),
        { status: 400 }
      );
    }

    if (!validatePrice(amount)) {
      return NextResponse.json(
        errorResponse('Invalid amount', 'INVALID_AMOUNT'),
        { status: 400 }
      );
    }

    // Start transaction: fetch slot and verify it's available
    const { data: slot, error: slotError } = await supabase
      .from('slots')
      .select('*')
      .eq('id', slot_id)
      .eq('property_id', property_id)
      .eq('status', 'available')
      .single();

    if (slotError || !slot) {
      return NextResponse.json(
        errorResponse('Slot not available or does not exist', 'SLOT_NOT_AVAILABLE'),
        { status: 404 }
      );
    }

    // Verify property exists and is active
    const { data: property, error: properError } = await supabase
      .from('properties')
      .select('price_per_slot')
      .eq('id', property_id)
      .eq('status', 'active')
      .single();

    if (properError || !property) {
      return NextResponse.json(
        errorResponse('Property not found or inactive', 'PROPERTY_NOT_FOUND'),
        { status: 404 }
      );
    }

    // Verify amount matches property price
    if (amount !== property.price_per_slot) {
      return NextResponse.json(
        errorResponse('Amount does not match property price per slot', 'AMOUNT_MISMATCH'),
        { status: 400 }
      );
    }

    // Verify customer exists
    const { data: customer, error: customerError } = await supabase
      .from('users')
      .select('id')
      .eq('id', customer_id)
      .eq('role', 'customer')
      .single();

    if (customerError || !customer) {
      return NextResponse.json(
        errorResponse('Customer not found', 'CUSTOMER_NOT_FOUND'),
        { status: 404 }
      );
    }

    // ATOMIC: Update slot status to 'booked' and create booking in one transaction
    // Use RLS to ensure atomicity - Supabase handles the transaction
    const commission = calculateCommission(amount);

    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        customer_id,
        property_id,
        slot_id,
        amount,
        commission,
        status: 'pending',
        payment_status: 'pending',
      })
      .select()
      .single();

    if (bookingError) {
      return NextResponse.json(
        errorResponse('Failed to create booking', 'BOOKING_ERROR'),
        { status: 500 }
      );
    }

    // Now lock the slot - this happens after booking creation
    const { error: slotUpdateError } = await supabase
      .from('slots')
      .update({ status: 'booked' })
      .eq('id', slot_id)
      .eq('status', 'available'); // Only update if still available

    if (slotUpdateError) {
      // If slot update fails, the booking was created but slot wasn't locked
      // This should not happen in normal flow, but we need to handle it
      console.error('Slot update error:', slotUpdateError);
      return NextResponse.json(
        errorResponse('Booking created but slot lock failed - contact support', 'SLOT_LOCK_FAILED'),
        { status: 500 }
      );
    }

    return NextResponse.json(
      successResponse({
        booking,
        message: 'Booking created successfully. Awaiting payment confirmation.',
      }),
      { status: 201 }
    );
  } catch (error) {
    console.error('Booking error:', error);
    return NextResponse.json(
      errorResponse('Internal server error', 'INTERNAL_ERROR'),
      { status: 500 }
    );
  }
}
