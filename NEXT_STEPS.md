# Rentathing MVP — Next Steps (Post-Implementation)

## 1. Set Up Supabase (Required to Run App)

### 1.1 Create Supabase Project
- Go to https://supabase.com
- Click "New project"
- Project name: `rentathing` (or your preference)
- Database password: Generate a strong one
- Region: Pick closest to Karachi (likely `us-east-1` or `eu-west-1`)
- Wait for provisioning (~2 min)

### 1.2 Get Credentials
- In Supabase dashboard, go to **Settings → API**
- Copy:
  - `NEXT_PUBLIC_SUPABASE_URL` (looks like `https://xxxxx.supabase.co`)
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (long string)
  - `SUPABASE_SERVICE_ROLE_KEY` (keep this secret, for server-side only)

### 1.3 Run Database Schema
- In Supabase, go to **SQL Editor**
- Click "New query"
- Open `/home/aru/Development/rentathing/database.sql` locally
- Copy entire contents into the SQL editor
- Click "Run" — wait for success message
- Verify all tables created: `users`, `properties`, `slots`, `bookings`

### 1.4 Enable Email Auth
- Go to **Authentication → Providers**
- Enable "Email" (should be on by default)
- Set "Confirm email" to required or optional per preference

### 1.5 Set Environment Variables
```bash
cp .env.local.example .env.local
# Edit .env.local and fill in:
# NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
# NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
# SUPABASE_SERVICE_ROLE_KEY=eyJ... (server-side use)
# TWILIO_* variables (leave blank for now, add later)
```

### 1.6 Test Local Dev Server
```bash
npm run dev
# Open http://localhost:3000
# You should see the landing page
```

---

## 2. Test Core Flows (End-to-End on Local)

### 2.1 Customer Signup & Browse
1. Open http://localhost:3000 → Click "Browse Properties"
2. Redirects to `/browse` (shows empty until owners add properties)
3. Click "Sign Up" → Role: "Book Properties" → Fill form → Submit
4. Check Supabase **Authentication** tab — new user should appear
5. Check **users** table — new row with role=`customer`

### 2.2 Owner Signup & Create Property
1. http://localhost:3000 → Click "List Your Property"
2. Signup with role "List My Property" → Fill form → Submit
3. Login with owner email/password → Redirected to `/owner/dashboard`
4. Click "+ Add Property" → Fill name/location/description/amenities/price → Submit
5. Check **properties** table — new row created with owner_id matching logged-in owner
6. Property should appear in owner's dashboard list

### 2.3 Add Availability Slots
1. Owner dashboard → Click "Manage" on property
2. Should see form to add slots (page: `/owner/property/[id]` — **TODO**: create this page)
3. Add slots: Date=2026-07-15, Time=10:00-14:00, 14:00-18:00
4. Check **slots** table — new rows created

### 2.4 Customer Browse & Book
1. Switch to customer account (or new browser incognito)
2. `/browse` → Filter by location or date
3. Property should appear
4. Click property → `/property/[id]` → Select date → See available slots
5. Click time slot → "Book Now"
6. Check **bookings** table — new row created with status=`pending`, payment_status=`pending`
7. Check **slots** table — slot status changed to `booked`

### 2.5 Admin Dashboard
1. Create a user with role=`admin` (manual insert in Supabase or create signup for admin)
2. Login as admin → should redirect to `/admin/dashboard`
3. See stats: Total Bookings, Total Commission, Pending Payments
4. See bookings table with all customer bookings, filter by status/payment_status

---

## 3. Add Missing Pages (Before Payment Integration)

### 3.1 Owner Property Management Page
**File**: `/home/aru/Development/rentathing/app/owner/property/[id]/page.tsx` (MISSING)

Should show:
- Property details (editable)
- Add/edit/delete slots form
- View bookings for this property
- Statistics (bookings this month, revenue)

### 3.2 Owner Bookings Tab
Populate the bookings tab in `/owner/dashboard/page.tsx` to show bookings for owner's properties with mark-as-completed action.

### 3.3 Booking Details Page (Admin)
**File**: `/home/aru/Development/rentathing/app/admin/booking/[id]/page.tsx` (MISSING)

Should show:
- Full booking details (customer, property, slot, amount, commission)
- Flag/resolve issue buttons
- Payment verification
- Refund option

---

## 4. Integrate Twilio for SMS Confirmations

### 4.1 Get Twilio Credentials
- Sign up at https://www.twilio.com
- Get Account SID and Auth Token from dashboard
- Get a Twilio phone number (WhatsApp-compatible if possible)
- Add to `.env.local`:
  ```
  TWILIO_ACCOUNT_SID=AC...
  TWILIO_AUTH_TOKEN=...
  TWILIO_PHONE_NUMBER=+1234567890
  ```

### 4.2 Create SMS Service
**File**: `/home/aru/Development/rentathing/lib/twilio.ts` (NEW)

```typescript
import twilio from 'twilio';

export async function sendConfirmationSMS(
  phone: string,
  bookingId: string,
  propertyName: string,
  slotTime: string
) {
  const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );

  await client.messages.create({
    body: `Booking confirmed! ${propertyName} on ${slotTime}. Ref: ${bookingId}`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phone,
  });
}
```

### 4.3 Call SMS After Booking
In `/app/api/bookings/create/route.ts`, after successful booking:
```typescript
await sendConfirmationSMS(
  customer.phone,
  booking.id,
  property.name,
  `${slot.date} ${slot.time_start}-${slot.time_end}`
);
```

Also send SMS to owner notifying of new booking.

---

## 5. Integrate Payment (EasyPaisa or Manual Bank Transfer)

### 5.1 For MVP: Manual Bank Transfer
Update `/app/booking/[id]/page.tsx` to:
1. Show bank details (HBL Account: 0123-4567-8901-2)
2. Customer transfers amount
3. Customer enters transaction ID
4. Backend marks booking.payment_status = `completed` when verified

### 5.2 For Later: EasyPaisa API
- Get API credentials from EasyPaisa
- Implement payment redirect flow
- Webhook to confirm payment and update booking

---

## 6. Add Photo Upload

### 6.1 Enable Supabase Storage
- In Supabase, go to **Storage**
- Create bucket: `property-photos` (public read)
- Update RLS policy to allow authenticated users to upload

### 6.2 Update Property Creation Form
In `/owner/dashboard/page.tsx`, add file input for photos:
```typescript
const file = /* from input */;
const path = `properties/${property.id}/${file.name}`;
await supabase.storage
  .from('property-photos')
  .upload(path, file);
const photoUrl = /* get public URL */;
await supabase.from('properties')
  .update({ photos: [...photos, photoUrl] })
  .eq('id', property.id);
```

---

## 7. Run Tests

```bash
npm test
# Verify booking atomicity under concurrent load
# Verify 10% commission calculation
# Verify slot time validation
```

---

## 8. Deploy to Vercel

### 8.1 Push Code to GitHub
```bash
git init
git add .
git commit -m "MVP: Booking marketplace with atomic transactions"
git remote add origin https://github.com/YOUR_USERNAME/rentathing.git
git push -u origin main
```

### 8.2 Deploy
- Go to https://vercel.com
- Import from GitHub
- Set environment variables (same as `.env.local`)
- Deploy

### 8.3 Configure Custom Domain (Optional)
- Add your domain in Vercel project settings

---

## File Checklist

### Already Created ✅
- ✅ Landing page (`/`)
- ✅ Auth pages (signup, login)
- ✅ Browse properties with filters
- ✅ Property detail + booking flow
- ✅ Booking confirmation page
- ✅ Owner dashboard
- ✅ Admin dashboard
- ✅ All API routes (auth, properties, slots, bookings, admin)
- ✅ Database schema
- ✅ Types & utilities
- ✅ Tests

### Need to Create ❌
- ❌ Owner property detail page (`/owner/property/[id]`)
- ❌ Admin booking detail page (`/admin/booking/[id]`)
- ❌ Twilio SMS service (`lib/twilio.ts`)
- ❌ Photo upload logic (extend property creation)
- ❌ Payment webhook handler

---

## Estimated Timeline

| Task | Effort | Duration |
|------|--------|----------|
| Supabase setup | 15 min | Done immediately |
| E2E testing (flows 2.1-2.5) | 30 min | 1 hour |
| Missing pages (owner property, admin booking detail) | 2 hrs | 2 hours |
| Twilio SMS integration | 30 min | 1 hour |
| Payment integration | 1-2 hrs | 2-4 hours |
| Photo upload | 1 hr | 1 hour |
| Deploy to Vercel | 15 min | 30 min |
| **Total** | **6-8 hrs** | **7-9 hours** |

---

## Questions Before You Start?

1. Do you want EasyPaisa or manual bank transfer for MVP payments?
2. Should SMS go to customer only, or also to owner?
3. Do you have a Supabase account ready?
4. Should we add Twilio WhatsApp support later, or stick to SMS?

---

**Next: Run Supabase setup (Section 1) to unblock local testing.**
