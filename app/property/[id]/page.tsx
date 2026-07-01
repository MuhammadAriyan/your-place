'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface Slot {
  id: string;
  date: string;
  time_start: string;
  time_end: string;
  status: 'available' | 'booked' | 'blocked';
}

interface Property {
  id: string;
  name: string;
  location: string;
  description: string;
  amenities: string[];
  price_per_slot: number;
  photos: string[];
}

export default function PropertyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const propertyId = params.id as string;

  const [property, setProperty] = useState<Property | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [booking, setBooking] = useState({ loading: false, error: '' });

  useEffect(() => {
    // Fetch property details (mock for now)
    setProperty({
      id: propertyId,
      name: 'Luxury Farmhouse',
      location: 'Defense, Karachi',
      description: 'Beautiful 5-acre farmhouse with pool, garden, and modern amenities. Perfect for family gatherings and events.',
      amenities: ['WiFi', 'Pool', 'Garden', 'Parking', 'AC', 'Dining Area'],
      price_per_slot: 15000,
      photos: [],
    });

    setLoading(false);
  }, [propertyId]);

  const handleDateSelect = async (date: string) => {
    setSelectedDate(date);
    setSelectedSlot(null);

    try {
      const response = await fetch(
        `/api/slots/available?property_id=${propertyId}&date=${date}`
      );
      const data = await response.json();

      if (response.ok) {
        setSlots(data.data.slots);
      } else {
        setError(data.error || 'Failed to fetch slots');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  const handleBooking = async () => {
    if (!selectedSlot) return;

    const user = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (!user) {
      router.push('/login');
      return;
    }

    const userObj = JSON.parse(user);
    setBooking({ loading: true, error: '' });

    try {
      const response = await fetch('/api/bookings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: userObj.id,
          property_id: propertyId,
          slot_id: selectedSlot.id,
          amount: property?.price_per_slot,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setBooking({ loading: false, error: data.error || 'Booking failed' });
        return;
      }

      // Redirect to booking confirmation
      router.push(`/booking/${data.data.booking.id}`);
    } catch (err) {
      setBooking({ loading: false, error: 'Network error. Please try again.' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-700"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/browse" className="text-gray-600 hover:text-gray-900">
            ← Back
          </Link>
          <Link href="/" className="text-2xl font-semibold text-gray-900" style={{ fontFamily: 'Crimson Text, serif' }}>
            yourplace
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Property Details */}
          <div className="lg:col-span-2">
            {/* Image */}
            <div className="bg-gradient-to-br from-gray-600 to-gray-700 rounded h-80 flex items-center justify-center mb-6">
              <svg width="120" height="120" viewBox="0 0 80 80" fill="none">
                <path d="M40 10l20 15v45H20V25l20-15z" fill="#f5f5f4" opacity="0.3"/>
                <rect x="28" y="32" width="12" height="12" fill="#f5f5f4" opacity="0.3"/>
                <rect x="48" y="32" width="12" height="12" fill="#f5f5f4" opacity="0.3"/>
              </svg>
            </div>

            {/* Info */}
            <div className="bg-white rounded p-6 mb-6 border border-gray-200">
              <h1 className="text-3xl font-semibold text-gray-900 mb-2" style={{ fontFamily: 'Crimson Text, serif' }}>{property?.name}</h1>
              <p className="text-lg text-gray-600 mb-4">📍 {property?.location}</p>
              <p className="text-gray-700 mb-6 leading-relaxed">{property?.description}</p>

              {/* Amenities */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {property?.amenities.map((amenity, idx) => (
                    <span
                      key={idx}
                      className="bg-stone-100 text-gray-700 px-4 py-2 rounded-full text-sm font-medium border border-gray-300"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded p-6 sticky top-24 border border-gray-200">
              {/* Price */}
              <div className="mb-6 pb-6 border-b border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Price per time slot</p>
                <p className="text-3xl font-semibold text-gray-900">
                  Rs {property?.price_per_slot.toLocaleString()}
                </p>
              </div>

              {/* Date Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Select Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => handleDateSelect(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-700"
                />
              </div>

              {/* Time Slots */}
              {selectedDate && (
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-900 mb-3">
                    Available Times
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {slots.filter((s) => s.status === 'available').length === 0 ? (
                      <p className="text-gray-600 text-sm">No available slots for this date</p>
                    ) : (
                      slots.map((slot) => (
                        <button
                          key={slot.id}
                          onClick={() =>
                            setSelectedSlot(
                              selectedSlot?.id === slot.id ? null : slot
                            )
                          }
                          disabled={slot.status !== 'available'}
                          className={`w-full p-3 rounded text-sm font-medium transition ${
                            slot.status === 'available'
                              ? selectedSlot?.id === slot.id
                                ? 'bg-gray-700 text-white'
                                : 'border-2 border-gray-300 text-gray-900 hover:border-gray-700'
                              : 'bg-stone-100 text-gray-500 cursor-not-allowed'
                          }`}
                        >
                          {slot.time_start} - {slot.time_end}
                          {slot.status === 'booked' && ' (Booked)'}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Booking Button */}
              {selectedSlot && (
                <div className="mb-4">
                  <div className="bg-gray-100 p-4 rounded mb-4 border border-gray-300">
                    <p className="text-sm text-gray-600">Selected:</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {selectedDate} {selectedSlot.time_start}-{selectedSlot.time_end}
                    </p>
                  </div>

                  {booking.error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded mb-4">
                      <p className="text-red-700 text-sm">{booking.error}</p>
                    </div>
                  )}

                  <button
                    onClick={handleBooking}
                    disabled={booking.loading}
                    className="w-full bg-gray-700 text-white py-3 rounded font-semibold hover:bg-gray-800 transition disabled:bg-gray-600"
                  >
                    {booking.loading ? 'Processing...' : 'Book Now'}
                  </button>
                </div>
              )}

              {/* Login Prompt */}
              {!selectedSlot && !selectedDate && (
                <Link
                  href="/login"
                  className="block text-center bg-gray-700 text-white py-3 rounded font-semibold hover:bg-gray-800 transition"
                >
                  Sign In to Book
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
