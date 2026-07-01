# Rentathing — Karachi Farmhouse/Villa Booking Marketplace

A marketplace platform where farmhouse/villa owners in Karachi list properties for free, and customers browse, check real-time slot availability, and book instantly.

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Supabase account (free tier available)
- Twilio account (for SMS confirmations)

### Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up Supabase**
   - Create a new Supabase project at https://supabase.com
   - Copy your `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Run the SQL schema from `database.sql` in the Supabase SQL Editor
   - Enable Email Auth in Supabase Authentication settings

3. **Configure environment variables**
   ```bash
   cp .env.local.example .env.local
   # Edit .env.local with your Supabase and Twilio credentials
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 in your browser.

## Project Structure

```
├── app/
│   ├── page.tsx                 # Landing page
│   ├── signup/page.tsx          # Sign up (customer/owner role selection)
│   ├── login/page.tsx           # Log in
│   ├── browse/page.tsx          # Customer: Browse & filter properties
│   ├── property/[id]/page.tsx   # Customer: Property detail & booking
│   ├── booking/[id]/page.tsx    # Customer: Booking confirmation & payment
│   ├── owner/
│   │   └── dashboard/page.tsx   # Owner: Manage properties & bookings
│   ├── admin/
│   │   └── dashboard/page.tsx   # Admin: View all bookings & revenue
│   └── api/
│       ├── auth/
│       │   ├── signup/route.ts
│       │   └── login/route.ts
│       ├── properties/
│       │   ├── create/route.ts
│       │   └── browse/route.ts
│       ├── slots/
│       │   ├── create/route.ts
│       │   └── available/route.ts
│       ├── bookings/
│       │   └── create/route.ts
│       └── admin/
│           └── bookings/route.ts
├── lib/
│   ├── types.ts                 # TypeScript types & interfaces
│   ├── supabase.ts              # Supabase client setup
│   └── utils.ts                 # Validation & helper functions
├── __tests__/
│   └── bookings.test.ts         # Booking flow tests
├── database.sql                 # Database schema (run in Supabase)
└── CLAUDE.md                    # Project guidelines
```

## Milestone 1 — MVP Feature Set

### ✅ Completed
- [x] Auth system (signup/login with role selection)
- [x] Property creation API (owners)
- [x] Property browsing with filters (location, price, date)
- [x] Slot creation API (owners set availability)
- [x] Slot availability check API
- [x] Atomic booking creation (prevents double-booking)
- [x] Owner dashboard (list & manage properties)
- [x] Admin dashboard (view all bookings, revenue, pending payments)
- [x] Mobile-first UI for all flows
- [x] Input validation & error handling on all routes

### 🔄 Next Steps (To Complete MVP)
1. **SMS/WhatsApp Confirmations** — Integrate Twilio API for booking confirmations
2. **Payment Integration** — EasyPaisa/JazzCash APIs or manual bank transfer flow
3. **Photo Upload** — Supabase Storage for property photos
4. **Booking Management** — Owner views bookings, mark as completed
5. **Testing** — Run Jest tests, verify atomic booking under concurrent load
6. **Deployment** — Deploy to Vercel

## Core Data Models

All tables include `created_at` and `updated_at` timestamps.

### Users
```sql
id (UUID, PK)
role (customer | owner | admin)
name, phone, email
```

### Properties
```sql
id (UUID, PK)
owner_id (FK to users)
name, location, description
photos[] (Supabase storage URLs)
amenities[] (array of strings)
price_per_slot (decimal)
status (active | inactive | archived)
```

### Slots
```sql
id (UUID, PK)
property_id (FK to properties)
date (YYYY-MM-DD)
time_start, time_end (HH:mm)
status (available | booked | blocked)
UNIQUE(property_id, date, time_start, time_end)
```

### Bookings
```sql
id (UUID, PK)
customer_id, property_id, slot_id (FKs)
amount (decimal, in PKR)
commission (10% of amount)
status (pending | confirmed | cancelled | completed)
payment_status (pending | completed | failed | refunded)
payment_reference (for EasyPaisa/JazzCash)
```

## API Endpoints

### Auth
- `POST /api/auth/signup` — Register customer or owner
- `POST /api/auth/login` — Login with email/password

### Properties
- `POST /api/properties/create` — Owner creates a property
- `GET /api/properties/browse` — Customer searches properties (filters: location, price, date)

### Slots
- `POST /api/slots/create` — Owner adds availability slots
- `GET /api/slots/available` — Customer views available slots for a property/date

### Bookings
- `POST /api/bookings/create` — Customer books a slot (ATOMIC: creates booking + locks slot)

### Admin
- `GET /api/admin/bookings` — View all bookings (filters: status, payment_status)

## Validation & Error Handling

All API routes include:
- Input validation (required fields, format checks, price > 0)
- Phone validation (Pakistani format: 03001234567 or +923001234567)
- Email validation (RFC format)
- Password validation (min 8 chars)
- Explicit error responses with error codes for debugging

Error response format:
```json
{
  "success": false,
  "error": "User-friendly error message",
  "code": "ERROR_CODE"
}
```

## Testing

Run tests with Jest:
```bash
npm test
```

Tests cover:
- Atomic slot locking (no double-booking)
- Commission calculation (10%)
- Slot time validation
- Booking field requirements

## Security Considerations

- ✅ Never store raw payment details — use provider tokens only
- ✅ Row-level security (RLS) enabled on all Supabase tables
- ✅ Phone numbers are unique and validated
- ✅ Email verification required before using account
- ✅ Admin endpoints verify user role before returning data

## Revenue Model

**Milestone 1 (MVP):** 10% commission on successful bookings only

- Customer books slot: `amount = Rs 15,000`
- Commission: `Rs 1,500` (10%)
- Owner receives: `Rs 13,500`

(Subscriptions and featured listings come in Milestone 2+)

## Development Notes

- All code is TypeScript — no JavaScript files
- UI is mobile-first using Tailwind CSS
- localStorage used for session management (replace with httpOnly cookies in production)
- API responses always include `success` boolean
- No dummy data in production code paths

---

**Marketplace Status:** MVP Phase — Milestone 1 in progress  
**Last Updated:** 2026-06-30
