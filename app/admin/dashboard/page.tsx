'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Booking {
  id: string;
  customer_id: string;
  property_id: string;
  amount: number;
  commission: number;
  status: string;
  payment_status: string;
  created_at: string;
  users?: { name: string; phone: string; email: string };
  properties?: { name: string; location: string };
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [stats, setStats] = useState({
    total_bookings: 0,
    total_revenue: 0,
    pending_payments: 0,
  });

  useEffect(() => {
    // Check if user is logged in and is admin
    const userStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (!userStr) {
      router.push('/login');
      return;
    }

    const userObj = JSON.parse(userStr);
    if (userObj.role !== 'admin') {
      router.push('/browse');
      return;
    }

    setUser(userObj);
    fetchBookings(userObj.id);
  }, [router]);

  const fetchBookings = async (adminId: string) => {
    try {
      const response = await fetch(`/api/admin/bookings?admin_id=${adminId}&limit=100`);
      const data = await response.json();

      if (!response.ok) {
        console.error('Failed to fetch bookings:', data.error);
        return;
      }

      setBookings(data.data.bookings);

      // Calculate stats
      const total = data.data.bookings.length;
      const totalRevenue = data.data.bookings.reduce(
        (sum: number, b: Booking) => sum + b.commission,
        0
      );
      const pendingPayments = data.data.bookings.filter(
        (b: Booking) => b.payment_status === 'pending'
      ).length;

      setStats({
        total_bookings: total,
        total_revenue: totalRevenue,
        pending_payments: pendingPayments,
      });
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('session');
    router.push('/');
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
      completed: 'bg-blue-100 text-blue-700',
    };
    return colors[status] || 'bg-stone-100 text-gray-700';
  };

  const getPaymentBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      completed: 'bg-green-100 text-green-700',
      failed: 'bg-red-100 text-red-700',
      refunded: 'bg-stone-100 text-gray-700',
    };
    return colors[status] || 'bg-stone-100 text-gray-700';
  };

  const filteredBookings = bookings.filter((b) => {
    if (filter === 'all') return true;
    if (filter === 'pending_payment') return b.payment_status === 'pending';
    if (filter === 'completed') return b.status === 'completed';
    return true;
  });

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
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-semibold text-gray-900" style={{ fontFamily: 'Crimson Text, serif' }}>
            yourplace Admin
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-gray-900">👤 {user?.name} (Admin)</span>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-600 hover:text-gray-900 px-4 py-2 rounded border border-gray-300 hover:border-gray-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded p-6 border border-gray-200">
            <p className="text-gray-600 text-sm font-medium mb-2">Total Bookings</p>
            <p className="text-4xl font-semibold text-gray-900">{stats.total_bookings}</p>
          </div>
          <div className="bg-white rounded p-6 border border-gray-200">
            <p className="text-gray-600 text-sm font-medium mb-2">Total Commission</p>
            <p className="text-4xl font-semibold text-gray-900">
              Rs {stats.total_revenue.toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded p-6 border border-gray-200">
            <p className="text-gray-600 text-sm font-medium mb-2">Pending Payments</p>
            <p className="text-4xl font-semibold text-orange-600">{stats.pending_payments}</p>
            <p className="text-xs text-gray-600 mt-2">
              {stats.pending_payments > 0 && '⚠️ Action required'}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded p-4 mb-6 border border-gray-200">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded font-medium transition ${
                filter === 'all'
                  ? 'bg-gray-700 text-white'
                  : 'bg-stone-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Bookings
            </button>
            <button
              onClick={() => setFilter('pending_payment')}
              className={`px-4 py-2 rounded font-medium transition ${
                filter === 'pending_payment'
                  ? 'bg-gray-700 text-white'
                  : 'bg-stone-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              ⚠️ Pending Payment ({stats.pending_payments})
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-4 py-2 rounded font-medium transition ${
                filter === 'completed'
                  ? 'bg-gray-700 text-white'
                  : 'bg-stone-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Completed
            </button>
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-white rounded overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-stone-100 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Booking ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Property
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Commission
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Payment
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-b border-gray-200 hover:bg-stone-50 transition"
                  >
                    <td className="px-6 py-4 text-sm font-mono text-gray-900">
                      {booking.id.substring(0, 8)}...
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div>
                        <p className="font-medium">{booking.users?.name}</p>
                        <p className="text-xs text-gray-600">{booking.users?.phone}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <p className="font-medium">{booking.properties?.name}</p>
                      <p className="text-xs text-gray-600">{booking.properties?.location}</p>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      Rs {booking.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      Rs {booking.commission.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getPaymentBadge(
                          booking.payment_status
                        )}`}
                      >
                        {booking.payment_status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(booking.created_at).toLocaleDateString('en-PK')}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button className="text-gray-700 hover:text-gray-900 font-medium">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredBookings.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-lg text-gray-600">No bookings found</p>
            </div>
          )}
        </div>

        {/* Footer Note */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded p-4">
          <p className="text-sm text-blue-700">
            <strong>Admin Note:</strong> Flag any suspicious bookings or issues by clicking "View"
            to see full details and take action.
          </p>
        </div>
      </div>
    </div>
  );
}
