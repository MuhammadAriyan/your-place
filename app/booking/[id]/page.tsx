'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface BookingDetails {
  id: string;
  customer_id: string;
  property_id: string;
  slot_id: string;
  amount: number;
  commission: number;
  status: string;
  payment_status: string;
  created_at: string;
}

export default function BookingConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'easypaisa' | 'bank' | null>(null);

  useEffect(() => {
    // Fetch booking details (mock for now)
    setBooking({
      id: bookingId,
      customer_id: 'cust-123',
      property_id: 'prop-456',
      slot_id: 'slot-789',
      amount: 15000,
      commission: 1500,
      status: 'pending',
      payment_status: 'pending',
      created_at: new Date().toISOString(),
    });
    setLoading(false);
  }, [bookingId]);

  const handlePayment = async (method: 'easypaisa' | 'bank') => {
    setPaymentMethod(method);

    if (method === 'bank') {
      // For MVP, use manual bank transfer
      // Show bank details and mark as pending payment
      alert('Payment details have been sent to your SMS. Please complete the transfer within 24 hours.');
    } else if (method === 'easypaisa') {
      // Redirect to EasyPaisa (implement when API key is available)
      alert('EasyPaisa integration coming soon. Please use bank transfer for now.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-700"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="bg-white rounded p-8 border border-gray-200 text-center">
          <p className="text-lg text-gray-600 mb-4">Booking not found</p>
          <Link href="/browse" className="text-gray-700 font-medium hover:underline">
            Return to browse
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link href="/" className="text-2xl font-semibold text-gray-900" style={{ fontFamily: 'Crimson Text, serif' }}>
            yourplace
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Success Message */}
        <div className="bg-green-50 border-l-4 border-green-600 p-6 rounded mb-8">
          <div className="flex items-start gap-4">
            <span className="text-3xl">✓</span>
            <div>
              <h1 className="text-2xl font-semibold text-green-700 mb-2" style={{ fontFamily: 'Crimson Text, serif' }}>Booking Confirmed!</h1>
              <p className="text-green-600">
                Your slot has been locked. Complete payment to finalize your booking.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded p-6 mb-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Booking Details</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                  <span className="text-gray-600">Booking ID</span>
                  <span className="font-mono text-gray-900">{booking.id}</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                  <span className="text-gray-600">Status</span>
                  <span className="inline-block bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium">
                    Awaiting Payment
                  </span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                  <span className="text-gray-600">Date Booked</span>
                  <span className="text-gray-900">
                    {new Date(booking.created_at).toLocaleDateString('en-PK')}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Booking Reference</span>
                  <span className="font-mono text-sm text-gray-900 bg-stone-100 px-3 py-1 rounded border border-gray-300">
                    BK-{booking.id.substring(0, 8).toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white rounded p-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Choose Payment Method</h2>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded mb-4">
                  <p className="text-red-700">{error}</p>
                </div>
              )}

              <div className="space-y-4">
                {/* Bank Transfer */}
                <button
                  onClick={() => handlePayment('bank')}
                  className={`w-full p-4 border-2 rounded text-left transition ${
                    paymentMethod === 'bank'
                      ? 'border-gray-700 bg-stone-100'
                      : 'border-gray-300 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-2xl">🏦</span>
                    <div>
                      <h3 className="font-semibold text-gray-900">Bank Transfer</h3>
                      <p className="text-sm text-gray-600">
                        Transfer to our HBL account. Details will be sent via SMS.
                      </p>
                      {paymentMethod === 'bank' && (
                        <div className="mt-3 bg-white p-3 rounded border border-gray-700">
                          <p className="text-xs text-gray-600 mb-2">Bank Details (check your SMS):</p>
                          <p className="font-mono text-sm text-gray-900">HBL Account: 0123-4567-8901-2</p>
                        </div>
                      )}
                    </div>
                  </div>
                </button>

                {/* EasyPaisa */}
                <button
                  onClick={() => handlePayment('easypaisa')}
                  className={`w-full p-4 border-2 rounded text-left transition opacity-60 cursor-not-allowed ${
                    paymentMethod === 'easypaisa'
                      ? 'border-gray-700 bg-stone-100'
                      : 'border-gray-300'
                  }`}
                  disabled
                >
                  <div className="flex items-start gap-4">
                    <span className="text-2xl">📱</span>
                    <div>
                      <h3 className="font-semibold text-gray-900">EasyPaisa / JazzCash</h3>
                      <p className="text-sm text-gray-600">
                        Coming soon. Quick mobile payment option.
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <p className="text-xs text-gray-600 mt-4">
                💡 Tip: Complete payment within 24 hours to confirm your booking.
              </p>
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded p-6 sticky top-24 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Price Breakdown</h3>

              <div className="space-y-3 pb-4 border-b border-gray-200">
                <div className="flex justify-between">
                  <span className="text-gray-600">Booking Amount</span>
                  <span className="font-semibold text-gray-900">
                    Rs {booking.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">yourplace Commission (10%)</span>
                  <span className="text-gray-600">- Rs {booking.commission.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 mb-6">
                <span className="font-semibold text-gray-900">Total to Pay</span>
                <span className="text-2xl font-semibold text-gray-900">
                  Rs {booking.amount.toLocaleString()}
                </span>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-4">
                <p className="text-xs text-blue-700">
                  <strong>Note:</strong> After payment confirmation, a booking confirmation SMS will be sent to your phone with all details.
                </p>
              </div>

              <Link
                href="/browse"
                className="block text-center text-gray-600 font-medium hover:text-gray-900 py-3 rounded border border-gray-300 hover:border-gray-700 transition"
              >
                Continue Browsing
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
