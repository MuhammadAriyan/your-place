import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { errorResponse, successResponse } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const { owner_id, name, location, description, amenities, price_per_slot } =
      await request.json();

    // Validate required fields
    if (!owner_id || !name || !location || !description || !price_per_slot) {
      return NextResponse.json(
        errorResponse('Missing required fields', 'MISSING_FIELDS'),
        { status: 400 }
      );
    }

    // Validate price
    if (typeof price_per_slot !== 'number' || price_per_slot <= 0) {
      return NextResponse.json(
        errorResponse('Price per slot must be a positive number', 'INVALID_PRICE'),
        { status: 400 }
      );
    }

    // Validate owner exists and has owner role
    const { data: owner, error: ownerError } = await supabase
      .from('users')
      .select('id, role')
      .eq('id', owner_id)
      .eq('role', 'owner')
      .single();

    if (ownerError || !owner) {
      return NextResponse.json(
        errorResponse('Owner not found or invalid', 'OWNER_NOT_FOUND'),
        { status: 404 }
      );
    }

    // Validate string fields
    if (typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        errorResponse('Property name must be a non-empty string', 'INVALID_NAME'),
        { status: 400 }
      );
    }

    if (typeof location !== 'string' || location.trim().length === 0) {
      return NextResponse.json(
        errorResponse('Location must be a non-empty string', 'INVALID_LOCATION'),
        { status: 400 }
      );
    }

    if (typeof description !== 'string' || description.trim().length === 0) {
      return NextResponse.json(
        errorResponse('Description must be a non-empty string', 'INVALID_DESCRIPTION'),
        { status: 400 }
      );
    }

    // Validate amenities array
    if (!Array.isArray(amenities)) {
      return NextResponse.json(
        errorResponse('Amenities must be an array', 'INVALID_AMENITIES'),
        { status: 400 }
      );
    }

    const validAmenities = amenities.filter(
      (a) => typeof a === 'string' && a.trim().length > 0
    );

    // Create property
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .insert({
        owner_id,
        name: name.trim(),
        location: location.trim(),
        description: description.trim(),
        amenities: validAmenities,
        price_per_slot,
        status: 'active',
      })
      .select()
      .single();

    if (propertyError) {
      console.error('Property creation error:', propertyError);
      return NextResponse.json(
        errorResponse('Failed to create property', 'CREATION_ERROR'),
        { status: 500 }
      );
    }

    return NextResponse.json(
      successResponse({
        property,
        message: 'Property created successfully. Add photos and set availability next.',
      }),
      { status: 201 }
    );
  } catch (error) {
    console.error('Create property error:', error);
    return NextResponse.json(
      errorResponse('Internal server error', 'INTERNAL_ERROR'),
      { status: 500 }
    );
  }
}
