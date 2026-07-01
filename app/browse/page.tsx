'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Property {
  id: string;
  name: string;
  location: string;
  description: string;
  amenities: string[];
  price_per_slot: number;
  photos: string[];
  has_available_slots_on_date?: boolean;
}

export default function BrowsePage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [filters, setFilters] = useState({
    location: '',
    date: '',
    price_min: '',
    price_max: '',
  });

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async (appliedFilters = filters) => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (appliedFilters.location) params.append('location', appliedFilters.location);
      if (appliedFilters.date) params.append('date', appliedFilters.date);
      if (appliedFilters.price_min) params.append('price_min', appliedFilters.price_min);
      if (appliedFilters.price_max) params.append('price_max', appliedFilters.price_max);

      const response = await fetch(`/api/properties/browse?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to fetch properties');
        return;
      }

      setProperties(data.data.properties);
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProperties();
  };

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-semibold text-gray-900" style={{ fontFamily: 'Crimson Text, serif' }}>
            yourplace
          </Link>
          <nav className="flex gap-4">
            <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900">
              Login
            </Link>
            <Link href="/signup" className="text-sm font-medium text-white bg-gray-700 px-4 py-2 rounded hover:bg-gray-800">
              Sign Up
            </Link>
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white rounded p-6 mb-8 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Find Your Escape</h2>
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Location Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">Location</label>
              <input
                type="text"
                name="location"
                value={filters.location}
                onChange={handleFilterChange}
                placeholder="e.g., Defense, Clifton"
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-700"
              />
            </div>

            {/* Date Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">Date</label>
              <input
                type="date"
                name="date"
                value={filters.date}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-700"
              />
            </div>

            {/* Price Min Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">Min Price (PKR)</label>
              <input
                type="number"
                name="price_min"
                value={filters.price_min}
                onChange={handleFilterChange}
                placeholder="e.g., 5000"
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-700"
              />
            </div>

            {/* Price Max Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">Max Price (PKR)</label>
              <input
                type="number"
                name="price_max"
                value={filters.price_max}
                onChange={handleFilterChange}
                placeholder="e.g., 50000"
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-700"
              />
            </div>

            {/* Search Button */}
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-gray-700 text-white py-2 rounded font-medium hover:bg-gray-800 transition"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded mb-8">
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-700"></div>
          </div>
        )}

        {/* Properties Grid */}
        {!loading && properties.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <Link
                key={property.id}
                href={`/property/${property.id}`}
                className="bg-white rounded overflow-hidden hover:shadow-lg transition border border-gray-200"
              >
                {/* Image Placeholder */}
                <div className="w-full h-48 bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center">
                  <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                    <path d="M40 10l20 15v45H20V25l20-15z" fill="#f5f5f4" opacity="0.3"/>
                    <rect x="28" y="32" width="12" height="12" fill="#f5f5f4" opacity="0.3"/>
                    <rect x="48" y="32" width="12" height="12" fill="#f5f5f4" opacity="0.3"/>
                  </svg>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{property.name}</h3>
                  <p className="text-sm text-gray-600 mb-3">📍 {property.location}</p>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{property.description}</p>

                  {/* Price */}
                  <div className="mb-4">
                    <p className="text-2xl font-semibold text-gray-900">
                      Rs {property.price_per_slot.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-600">per time slot</p>
                  </div>

                  {/* Amenities */}
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {property.amenities.slice(0, 3).map((amenity, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-stone-100 text-gray-700 px-2 py-1 rounded-full border border-gray-300"
                        >
                          {amenity}
                        </span>
                      ))}
                      {property.amenities.length > 3 && (
                        <span className="text-xs text-gray-600">+{property.amenities.length - 3} more</span>
                      )}
                    </div>
                  </div>

                  {/* Availability Badge */}
                  {filters.date && property.has_available_slots_on_date ? (
                    <div className="inline-block bg-green-100 text-green-700 text-xs font-medium px-3 py-1 rounded">
                      ✓ Available
                    </div>
                  ) : filters.date && !property.has_available_slots_on_date ? (
                    <div className="inline-block bg-gray-200 text-gray-700 text-xs font-medium px-3 py-1 rounded">
                      Fully Booked
                    </div>
                  ) : (
                    <button className="w-full bg-gray-700 text-white py-2 rounded font-medium hover:bg-gray-800 transition text-sm">
                      View Details
                    </button>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* No Results */}
        {!loading && properties.length === 0 && !error && (
          <div className="text-center py-16">
            <p className="text-lg text-gray-600 mb-4">No places found matching your search.</p>
            <button
              onClick={() => {
                setFilters({ location: '', date: '', price_min: '', price_max: '' });
                fetchProperties({ location: '', date: '', price_min: '', price_max: '' });
              }}
              className="text-gray-700 font-medium hover:underline"
            >
              Clear filters and try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
