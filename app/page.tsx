export default function Home() {
  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b border-gray-200 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-semibold text-gray-900" style={{ fontFamily: 'Crimson Text, serif' }}>
            yourplace
          </h1>
          <nav className="flex gap-4">
            <a href="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900">
              Login
            </a>
            <a href="/signup" className="text-sm font-medium text-white bg-gray-700 px-4 py-2 rounded hover:bg-gray-800 transition">
              Sign Up
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-4 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-5xl font-semibold text-gray-900 mb-6" style={{ fontFamily: 'Crimson Text, serif' }}>
            Escape to Your Place
          </h2>
          <p className="text-lg text-gray-600 mb-10 leading-relaxed">
            Discover peaceful farmhouses and villas in Karachi. Real-time availability, instant booking, your getaway starts here.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/browse" className="bg-gray-700 text-white px-8 py-3 rounded font-medium hover:bg-gray-800 transition">
              Browse Stays
            </a>
            <a href="/signup?role=owner" className="border-2 border-gray-700 text-gray-700 px-8 py-3 rounded font-medium hover:bg-gray-50 transition">
              List Your Place
            </a>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-20 px-4 border-t border-gray-200">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-semibold text-gray-900 text-center mb-16" style={{ fontFamily: 'Crimson Text, serif' }}>
            How It Works
          </h3>
          <div className="grid md:grid-cols-3 gap-12">
            {/* Step 1 */}
            <div className="text-center">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 bg-stone-100">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <path d="M10 30h20v-2h-2v-10h2v-2h-6v-6h-6v6h-6v2h2v10h-2v2z" stroke="#4b5563" strokeWidth="1.5" fill="#4b5563" />
                </svg>
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">Browse</h4>
              <p className="text-gray-600">Search by location, date, or price. See what's available in real time.</p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 bg-stone-100">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <rect x="8" y="6" width="24" height="28" rx="2" stroke="#4b5563" strokeWidth="1.5" fill="none" />
                  <path d="M12 10h16M12 15h16M12 20h16" stroke="#4b5563" strokeWidth="1.5" />
                </svg>
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">Choose</h4>
              <p className="text-gray-600">Pick your dates and time slot. Instant confirmation, no waiting.</p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 bg-stone-100">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <circle cx="20" cy="20" r="14" stroke="#4b5563" strokeWidth="1.5" fill="none" />
                  <path d="M17 20l3 3 6-6" stroke="#4b5563" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">Confirm</h4>
              <p className="text-gray-600">Get SMS confirmation. Your booking is locked and ready.</p>
            </div>
          </div>
        </div>
      </section>

      {/* For Owners */}
      <section className="bg-stone-50 py-20 px-4 border-t border-gray-200">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-3xl font-semibold text-gray-900 text-center mb-12" style={{ fontFamily: 'Crimson Text, serif' }}>
            For Property Owners
          </h3>
          <div className="space-y-4">
            <div className="bg-white p-6 rounded flex items-start gap-4 border border-gray-200">
              <div className="text-gray-700 text-xl font-bold mt-1">✓</div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">List for Free</h4>
                <p className="text-gray-600">Add photos, amenities, and set your availability. No upfront cost.</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded flex items-start gap-4 border border-gray-200">
              <div className="text-gray-700 text-xl font-bold mt-1">✓</div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Manage Your Calendar</h4>
                <p className="text-gray-600">Block dates, set prices, and track bookings in one dashboard.</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded flex items-start gap-4 border border-gray-200">
              <div className="text-gray-700 text-xl font-bold mt-1">✓</div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Earn, Keep Control</h4>
                <p className="text-gray-600">10% commission on bookings. Direct payouts, no surprises.</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded flex items-start gap-4 border border-gray-200">
              <div className="text-gray-700 text-xl font-bold mt-1">✓</div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Support When You Need It</h4>
                <p className="text-gray-600">Admin dashboard, SMS notifications, and dedicated support.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-white py-20 px-4 border-t border-gray-200">
        <div className="max-w-3xl mx-auto text-center">
          <h3 className="text-3xl font-semibold text-gray-900 mb-4" style={{ fontFamily: 'Crimson Text, serif' }}>
            Ready to Explore?
          </h3>
          <p className="text-lg text-gray-600 mb-10">
            Join Karachi's most trusted farmhouse marketplace.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/browse" className="bg-gray-700 text-white px-8 py-3 rounded font-medium hover:bg-gray-800 transition">
              Start Browsing
            </a>
            <a href="/signup" className="border-2 border-gray-700 text-gray-700 px-8 py-3 rounded font-medium hover:bg-gray-50 transition">
              Create an Account
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-4 border-t border-gray-800">
        <div className="max-w-6xl mx-auto text-center text-sm">
          <p>&copy; 2026 yourplace. All rights reserved. | Karachi, Pakistan</p>
        </div>
      </footer>
    </div>
  );
}
