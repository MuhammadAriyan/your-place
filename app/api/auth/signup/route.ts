import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { errorResponse, successResponse, validateEmail, validatePhone } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const { email, password, phone, name, role } = await request.json();

    // Validate input
    if (!email || !password || !phone || !name || !role) {
      return NextResponse.json(
        errorResponse('Missing required fields', 'MISSING_FIELDS'),
        { status: 400 }
      );
    }

    if (!validateEmail(email)) {
      return NextResponse.json(
        errorResponse('Invalid email format', 'INVALID_EMAIL'),
        { status: 400 }
      );
    }

    if (!validatePhone(phone)) {
      return NextResponse.json(
        errorResponse('Invalid Pakistani phone number', 'INVALID_PHONE'),
        { status: 400 }
      );
    }

    if (!['customer', 'owner'].includes(role)) {
      return NextResponse.json(
        errorResponse('Invalid role', 'INVALID_ROLE'),
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        errorResponse('Password must be at least 8 characters', 'WEAK_PASSWORD'),
        { status: 400 }
      );
    }

    // Sign up with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      return NextResponse.json(
        errorResponse(authError.message, 'AUTH_ERROR'),
        { status: 400 }
      );
    }

    if (!authData.user) {
      return NextResponse.json(
        errorResponse('Failed to create user', 'AUTH_FAILED'),
        { status: 500 }
      );
    }

    // Create user profile
    const { error: profileError } = await supabase.from('users').insert({
      id: authData.user.id,
      role,
      name,
      email,
      phone,
    });

    if (profileError) {
      // Clean up auth user if profile creation fails
      await supabase.auth.admin?.deleteUser(authData.user.id);
      return NextResponse.json(
        errorResponse('Failed to create user profile', 'PROFILE_ERROR'),
        { status: 500 }
      );
    }

    return NextResponse.json(
      successResponse({
        user: authData.user,
        message: 'Signup successful. Please verify your email.',
      }),
      { status: 201 }
    );
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      errorResponse('Internal server error', 'INTERNAL_ERROR'),
      { status: 500 }
    );
  }
}
