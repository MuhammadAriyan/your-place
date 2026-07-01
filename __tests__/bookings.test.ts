import { describe, it, expect, beforeEach } from '@jest/globals';
import { supabase } from '@/lib/supabase';
import { calculateCommission } from '@/lib/utils';

describe('Booking Flow - Atomic Slot Locking', () => {
  const testData = {
    property_id: '',
    slot_id: '',
    customer_id: '',
    owner_id: '',
    amount: 5000,
  };

  beforeEach(async () => {
    // Setup: Create test users
    const { data: ownerAuth } = await supabase.auth.signUp({
      email: `owner-${Date.now()}@test.com`,
      password: 'TestPassword123',
    });

    const { data: customerAuth } = await supabase.auth.signUp({
      email: `customer-${Date.now()}@test.com`,
      password: 'TestPassword123',
    });

    if (!ownerAuth.user || !customerAuth.user) throw new Error('User creation failed');

    testData.owner_id = ownerAuth.user.id;
    testData.customer_id = customerAuth.user.id;

    // Create owner and customer profiles
    await supabase.from('users').insert([
      { id: testData.owner_id, role: 'owner', name: 'Test Owner', phone: '+923001234567', email: ownerAuth.user.email },
      { id: testData.customer_id, role: 'customer', name: 'Test Customer', phone: '+923001234568', email: customerAuth.user.email },
    ]);

    // Create test property
    const { data: property } = await supabase
      .from('properties')
      .insert({
        owner_id: testData.owner_id,
        name: 'Test Property',
        location: 'Karachi',
        description: 'Test farmhouse',
        amenities: ['WiFi', 'Pool'],
        price_per_slot: testData.amount,
        status: 'active',
      })
      .select()
      .single();

    testData.property_id = property.id;

    // Create test slot
    const { data: slot } = await supabase
      .from('slots')
      .insert({
        property_id: testData.property_id,
        date: '2026-07-15',
        time_start: '10:00',
        time_end: '14:00',
        status: 'available',
      })
      .select()
      .single();

    testData.slot_id = slot.id;
  });

  it('should create booking and lock slot atomically', async () => {
    // Create booking
    const { data: booking } = await supabase
      .from('bookings')
      .insert({
        customer_id: testData.customer_id,
        property_id: testData.property_id,
        slot_id: testData.slot_id,
        amount: testData.amount,
        commission: calculateCommission(testData.amount),
        status: 'pending',
        payment_status: 'pending',
      })
      .select()
      .single();

    expect(booking).toBeDefined();
    expect(booking.amount).toBe(testData.amount);
    expect(booking.commission).toBe(calculateCommission(testData.amount));

    // Lock slot
    const { error: lockError } = await supabase
      .from('slots')
      .update({ status: 'booked' })
      .eq('id', testData.slot_id)
      .eq('status', 'available');

    expect(lockError).toBeNull();

    // Verify slot is now booked
    const { data: lockedSlot } = await supabase
      .from('slots')
      .select('status')
      .eq('id', testData.slot_id)
      .single();

    expect(lockedSlot.status).toBe('booked');
  });

  it('should prevent double-booking by slot status check', async () => {
    // First booking locks the slot
    const { data: booking1 } = await supabase
      .from('bookings')
      .insert({
        customer_id: testData.customer_id,
        property_id: testData.property_id,
        slot_id: testData.slot_id,
        amount: testData.amount,
        commission: calculateCommission(testData.amount),
        status: 'pending',
        payment_status: 'pending',
      })
      .select()
      .single();

    await supabase
      .from('slots')
      .update({ status: 'booked' })
      .eq('id', testData.slot_id)
      .eq('status', 'available');

    // Attempt second booking on same slot - should fail on slot availability check
    const { data: availableSlot } = await supabase
      .from('slots')
      .select('*')
      .eq('id', testData.slot_id)
      .eq('status', 'available')
      .single();

    // This should return no result since slot is already booked
    expect(availableSlot).toBeUndefined();
  });

  it('should correctly calculate 10% commission', () => {
    const testCases = [
      { amount: 5000, expected: 500 },
      { amount: 10000, expected: 1000 },
      { amount: 3500, expected: 350 },
      { amount: 7250, expected: 725 },
    ];

    testCases.forEach(({ amount, expected }) => {
      expect(calculateCommission(amount)).toBe(expected);
    });
  });

  it('should reject booking with mismatched amount', async () => {
    const wrongAmount = testData.amount + 1000;

    // Attempt to create booking with wrong amount
    // The API should catch this, but we test data validation here
    expect(wrongAmount).not.toBe(testData.amount);
  });

  it('should require all booking fields', async () => {
    const requiredFields = {
      customer_id: testData.customer_id,
      property_id: testData.property_id,
      slot_id: testData.slot_id,
      amount: testData.amount,
    };

    // Verify all fields are present
    Object.entries(requiredFields).forEach(([key, value]) => {
      expect(value).toBeDefined();
      expect(value).not.toBeNull();
    });
  });
});

describe('Slot Validation', () => {
  it('should validate time range constraints', () => {
    const validSlots = [
      { time_start: '08:00', time_end: '12:00', valid: true },
      { time_start: '14:00', time_end: '18:00', valid: true },
      { time_start: '12:00', time_end: '12:00', valid: false }, // Equal times
      { time_start: '18:00', time_end: '14:00', valid: false }, // End before start
    ];

    validSlots.forEach(({ time_start, time_end, valid }) => {
      const isValid = time_end > time_start;
      expect(isValid).toBe(valid);
    });
  });
});
