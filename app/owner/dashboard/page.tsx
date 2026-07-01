'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Property {
  id: string;
  name: string;
  location: string;
  price_per_slot: number;
  status: string;
  created_at: string;
}

export default function OwnerDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('properties');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newProperty, setNewProperty] = useState({
    name: '',
    location: '',
    description: '',
    amenities: '',
    price_per_slot: '',
  });

  useEffect(() => {
    // Check if user is logged in
    const userStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (!userStr) {
      router.push('/login');
      return;
    }

    const userObj = JSON.parse(userStr);
    if (userObj.role !== 'owner') {
      router.push('/browse');
      return;
    }

    setUser(userObj);
    setLoading(false);

    // TODO: Fetch properties from API
    setProperties([
      {
        id: 'prop-1',
        name: 'Luxury Farmhouse',
        location: 'Defense, Karachi',
        price_per_slot: 15000,
        status: 'active',
        created_at: '2026-06-15',
      },
    ]);
  }, [router]);

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const response = await fetch('/api/properties/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          owner_id: user.id,
          name: newProperty.name,
          location: newProperty.location,
          description: newProperty.description,
          amenities: newProperty.amenities.split(',').map((a) => a.trim()),
          price_per_slot: parseFloat(newProperty.price_per_slot),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(`Error: ${data.error}`);
        return;
      }

      // Reset form and refresh properties
      setNewProperty({
        name: '',
        location: '',
        description: '',
        amenities: '',
        price_per_slot: '',
      });
      setShowCreateForm(false);

      // Refetch properties
      setProperties([...properties, data.data.property]);
    } catch (error) {
      alert('Failed to create property');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('session');
    router.push('/');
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
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-semibold text-gray-900" style={{ fontFamily: 'Crimson Text, serif' }}>
            yourplace
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-gray-900">👤 {user?.name}</span>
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
        {/* Tabs */}
        <div className="mb-8">
          <div className="flex gap-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('properties')}
              className={`py-3 px-4 font-medium border-b-2 transition ${
                activeTab === 'properties'
                  ? 'border-gray-700 text-gray-700'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              📋 My Properties
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`py-3 px-4 font-medium border-b-2 transition ${
                activeTab === 'bookings'
                  ? 'border-gray-700 text-gray-700'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              📅 Bookings
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-3 px-4 font-medium border-b-2 transition ${
                activeTab === 'settings'
                  ? 'border-gray-700 text-gray-700'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              ⚙️ Settings
            </button>
          </div>
        </div>

        {/* Properties Tab */}
        {activeTab === 'properties' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-semibold text-gray-900" style={{ fontFamily: 'Crimson Text, serif' }}>My Properties</h1>
              <button
                onClick={() => setShowCreateForm(!showCreateForm)}
                className="bg-gray-700 text-white px-6 py-2 rounded font-medium hover:bg-gray-800 transition"
              >
                + Add Property
              </button>
            </div>

            {/* Create Property Form */}
            {showCreateForm && (
              <div className="bg-white rounded p-6 mb-8 border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Create New Property</h2>
                <form onSubmit={handleCreateProperty} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1">
                        Property Name
                      </label>
                      <input
                        type="text"
                        value={newProperty.name}
                        onChange={(e) =>
                          setNewProperty({ ...newProperty, name: e.target.value })
                        }
                        placeholder="e.g., Luxury Farmhouse"
                        className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-700"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1">
                        Location
                      </label>
                      <input
                        type="text"
                        value={newProperty.location}
                        onChange={(e) =>
                          setNewProperty({ ...newProperty, location: e.target.value })
                        }
                        placeholder="e.g., Defense, Karachi"
                        className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-700"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                      Description
                    </label>
                    <textarea
                      value={newProperty.description}
                      onChange={(e) =>
                        setNewProperty({ ...newProperty, description: e.target.value })
                      }
                      placeholder="Describe your property..."
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-700"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1">
                        Amenities (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={newProperty.amenities}
                        onChange={(e) =>
                          setNewProperty({ ...newProperty, amenities: e.target.value })
                        }
                        placeholder="WiFi, Pool, Garden, AC"
                        className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-700"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1">
                        Price Per Slot (PKR)
                      </label>
                      <input
                        type="number"
                        value={newProperty.price_per_slot}
                        onChange={(e) =>
                          setNewProperty({ ...newProperty, price_per_slot: e.target.value })
                        }
                        placeholder="e.g., 15000"
                        className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-700"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      type="submit"
                      className="bg-gray-700 text-white px-6 py-2 rounded font-medium hover:bg-gray-800 transition"
                    >
                      Create Property
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="border border-gray-300 text-gray-600 px-6 py-2 rounded font-medium hover:bg-stone-50 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Properties List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <div key={property.id} className="bg-white rounded overflow-hidden border border-gray-200 hover:shadow-lg transition">
                  <div className="bg-gradient-to-br from-gray-600 to-gray-700 h-40 flex items-center justify-center">
                    <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                      <path d="M40 10l20 15v45H20V25l20-15z" fill="#f5f5f4" opacity="0.3"/>
                      <rect x="28" y="32" width="12" height="12" fill="#f5f5f4" opacity="0.3"/>
                      <rect x="48" y="32" width="12" height="12" fill="#f5f5f4" opacity="0.3"/>
                    </svg>
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{property.name}</h3>
                    <p className="text-sm text-gray-600 mb-3">📍 {property.location}</p>
                    <p className="text-2xl font-semibold text-gray-900 mb-4">
                      Rs {property.price_per_slot.toLocaleString()}
                    </p>
                    <div className="flex gap-2">
                      <Link
                        href={`/owner/property/${property.id}`}
                        className="flex-1 bg-gray-700 text-white py-2 rounded text-sm font-medium hover:bg-gray-800 transition text-center"
                      >
                        Manage
                      </Link>
                      <button className="flex-1 border border-gray-300 text-gray-600 py-2 rounded text-sm font-medium hover:bg-stone-50 transition">
                        View Bookings
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {properties.length === 0 && !showCreateForm && (
              <div className="bg-white rounded p-12 text-center border border-gray-200">
                <p className="text-lg text-gray-600 mb-4">No properties listed yet</p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="bg-gray-700 text-white px-6 py-2 rounded font-medium hover:bg-gray-800 transition inline-block"
                >
                  Create Your First Property
                </button>
              </div>
            )}
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-6" style={{ fontFamily: 'Crimson Text, serif' }}>Bookings</h1>
            <div className="bg-white rounded p-12 text-center border border-gray-200">
              <p className="text-lg text-gray-600">Bookings management coming soon</p>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-6" style={{ fontFamily: 'Crimson Text, serif' }}>Settings</h1>
            <div className="bg-white rounded p-6 border border-gray-200">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-1">Email</label>
                  <p className="text-gray-900">{user?.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-1">Phone</label>
                  <p className="text-gray-900">{user?.phone}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
