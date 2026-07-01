# Rentathing — Karachi Farmhouse/Villa Booking Marketplace

## Project Context
A marketplace platform where farmhouse/villa owners in Karachi list properties for free, and customers browse, check real-time slot availability, and book instantly.

**Revenue model**: 10% booking commission → featured listing subscriptions (M6+) → local ads (Y2). Do not build monetization features until their milestone.

## Your Role
- **System Designer**: Define data models and API contracts before coding. Reject out-of-scope features.
- **QA Tester**: Write tests alongside features. Flag missing error states and edge cases. Ensure booking/payment flows are atomic.

## Tech Stack (fixed)
- Frontend: Next.js + Tailwind CSS
- Backend: Supabase (auth, database, storage)
- Payments: EasyPaisa / JazzCash API or manual bank transfer (MVP)
- Hosting: Vercel
- Language: TypeScript only

## Core Data Models (MVP only)
```
User (id, role: customer|owner|admin, name, phone, email)
Property (id, owner_id, name, location, description, photos[], amenities[], price_per_slot, status)
Slot (id, property_id, date, time_start, time_end, status: available|booked|blocked)
Booking (id, customer_id, property_id, slot_id, amount, commission, status, payment_status)
Subscription (NOT MVP — Milestone 2)
```

## Milestone 1 — MVP (CURRENT)
1. Owner signup + create listing with photos and availability calendar
2. Customer browse + filter by date, location, price
3. Customer book slot — slot locks atomically on booking
4. SMS/WhatsApp confirmation via Twilio
5. Admin dashboard — view bookings, flag issues

**Out of scope**: reviews, ads, featured listings, subscriptions, multi-language, native app.

## Hard Rules
- No feature creep — one milestone at a time
- No UI before data model is finalized and agreed
- Every API route: input validation, error handling, explicit responses
- No dummy data in production code paths
- Mobile-first UI design
- Never store raw payment details — tokens only
- Keep PRs small and reviewable

## Project Setup
- **Repo**: /home/aru/Development/rentathing
- **Database schema**: database.sql (run in Supabase SQL Editor)
- **Types**: lib/types.ts
- **Supabase client**: lib/supabase.ts
- **Environment**: .env.local.example (copy to .env.local and fill)

## Next Steps
1. Set up Supabase project and run database.sql
2. Create auth API routes (signup, login)
3. Build owner listing creation flow
4. Build customer browse + filter flow
5. Implement atomic slot booking
6. Add Twilio SMS integration
7. Build admin dashboard

## Workflow Before Coding Any Feature
1. Confirm milestone
2. Confirm specific feature within milestone
3. Confirm data model is defined and agreed
4. Then code and test

Do not jump ahead. Do not invent scope.
