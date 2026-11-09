# Kanelijo Web App — Complete Project Documentation

> **Last Updated:** March 19, 2026  
> **Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (PostgreSQL + Auth + Storage) · Cloudinary (image CDN)  
> **Brand Gradient:** `#E83A30` → `#F0994E` (Red-to-Orange)  
> **Design Philosophy:** Premium Minimalist · Mobile-First · No brokerage fees · Student-safe platform

---

## 🗂 DIRECTORY STRUCTURE

```
src/
├── app/
│   ├── page.tsx                  ← Homepage
│   ├── layout.tsx                ← Root layout (Navbar, Footer, FeedbackWidget, TopLoader)
│   ├── about/                    ← About page
│   ├── actions/                  ← Global server actions
│   ├── api/                      ← API routes (cloudinary-sign, etc.)
│   ├── auth/                     ← Auth callback handler (/auth/signout, /auth/callback)
│   ├── become-a-host/            ← Identity verification page (students → owners)
│   ├── coming-soon/              ← Placeholder page for future features
│   ├── complete-profile/         ← After OAuth: user fills missing profile fields
│   ├── contact/                  ← Contact Us page (Supabase-connected form)
│   ├── dashboard/                ← User dashboard (owner + student views)
│   ├── help/                     ← Help & FAQ page
│   ├── join/                     ← Join the Team page
│   ├── list-room/                ← Multi-step room listing form (owners only)
│   ├── login/                    ← Login page
│   ├── privacy/                  ← Privacy Policy page
│   ├── rooms/                    ← Room listings browse page
│   │   └── [id]/                 ← Room Detail page
│   ├── signup/                   ← Signup page
│   ├── terms/                    ← Terms of Service page
│   ├── trust-and-safety/         ← Trust & Safety page
│   └── verify-otp/               ← OTP verification step
├── components/
│   ├── auth/                     ← GoogleAuthButton, ProfileCompletionGate
│   ├── dashboard/                ← BookingsTab
│   ├── layout/                   ← Navbar, Footer, AppPromoBanner, FeedbackWidget
│   ├── maps/                     ← InnerMap, RoomMap
│   ├── rooms/                    ← RoomCard, LikeButton, ShareButton, ContactOwnerButton, RequestBookButton, ImageGallery, RoomDetailGallery, StarRating
│   └── ui/                       ← BackButton, SubmitButton
└── utils/
    └── supabase/
        ├── client.ts             ← createBrowserClient (client components)
        ├── server.ts             ← createServerClient (server components/actions)
        └── middleware.ts         ← Session refresh + route protection
```

---

## 🔐 AUTHENTICATION SYSTEM

### Signup (`/signup`)
**File:** `src/app/signup/page.tsx` + `src/app/signup/actions.ts`

**Fields:**
- Full Name (required)
- Email (required)
- Password (required)
- Phone Number (required, 10 digits)
- Confirm Phone (must match Phone)
- Role selector: **Student / Seeker** or **Room Owner**

**Buttons:**
- `Create Account` → uses `SubmitButton` component → shows loading spinner + "Creating Account..." on click, disabled during submission (prevents double-submit)
- `Continue with Google` → `GoogleAuthButton` component → triggers Supabase OAuth

**Logic:**
1. Client validates phone === confirmPhone before submitting
2. Server action calls `supabase.auth.signUp()` with email+password
3. On success → redirects to `/verify-otp` for email OTP verification
4. On error → redirects back with `?message=` error in URL

---

### Login (`/login`)
**File:** `src/app/login/page.tsx`

**Fields:**
- Email
- Password

**Buttons:**
- `Sign In` → uses `SubmitButton` → shows "Signing In..." during submission (prevents double-submit)
- `Continue with Google` → GoogleAuthButton

**Logic:**
1. Server action calls `supabase.auth.signInWithPassword()`
2. On success → `redirect('/')` (homepage)
3. On error → redirect back with `?message=` param

---

### OTP Verification (`/verify-otp`)
**File:** `src/app/verify-otp/page.tsx`

**Fields:** 6-digit OTP code input

**Buttons:**
- `Verify Email` → client-side loading state `isLoading` → shows "Verifying..." + spinner

**Logic:**
1. Calls `supabase.auth.verifyOtp()` with the code
2. On success → redirects to `/complete-profile`
3. On error → shows inline error message

---

### Complete Profile (`/complete-profile`)
**File:** `src/app/complete-profile/page.tsx`

Shown after Google OAuth or email signup when profile data is incomplete.

**Fields:** Full Name, Phone, Role selection

**Buttons:**
- `Save & Continue` → `isLoading` state → "Saving..." on click

---

### Sign Out
- Desktop: `LogOut` icon button in dashboard header
- Sidebar: Logout button (bottom of sidebar)
- Mobile: "Sign Out" button at bottom of dashboard workspace
- **Action:** POST to `/auth/signout` → Supabase signOut → redirect to `/`

---

### Google OAuth Flow
- Button: `GoogleAuthButton`
- Triggers Supabase OAuth with Google provider
- Redirect URI: `/auth/callback`
- After callback → if profile incomplete → `/complete-profile`

---

### Route Protection (Middleware)
**File:** `src/utils/supabase/middleware.ts`

- `/dashboard/*` → requires login, else redirect to `/login`
- `/list-room/*` → checked at page level (see below)

---

## 🏠 HOMEPAGE (`/`)

**File:** `src/app/page.tsx`

**Sections:**
- Hero with typewriter animation cycling through locations
- "Find Your Room" search CTA button → `/rooms`
- Featured rooms grid (from Supabase)
- How it Works section
- App promotion banner

---

## 🔍 ROOM BROWSE (`/rooms`)

**File:** `src/app/rooms/page.tsx`

**Features:**
- Server-side fetch of all `Available` rooms from Supabase
- RoomCard grid (10 rooms initially) + "View More" button for client-side pagination
- Filter/search functionality
- Map view toggle (uses `InnerMap` / `RoomMap` components)

### RoomCard Component
**File:** `src/components/rooms/RoomCard.tsx`

**Displays:** Room photo gallery (up to 5 images), room type badge, star rating, location, amenities tags (WiFi/AC/Parking etc.), price/month

**Buttons:**
- **Card click** → navigates same-window to `/rooms/[id]` (history preserved, back button works)
- **Like (Heart) button** → `LikeButton` component → toggles saved state in `saved_rooms` table
- **Share button** → `ShareButton` component → Web Share API or clipboard copy

---

## 🏡 ROOM DETAIL PAGE (`/rooms/[id]`)

**File:** `src/app/rooms/[id]/page.tsx`

**Data fetched from Supabase:**
- Room data joined with owner profile (`profiles.full_name`, `profiles.phone`, `profiles.profile_image`)
- User's save state (`saved_rooms` table)
- Room ratings (`room_ratings` table)

**Sections:**
1. **Back Button** → `BackButton` component → `router.back()` (goes to previous page, NOT homepage)
2. **Header** → Room type badge, title, star rating, address, price/month, security deposit
3. **Share + Like buttons** → top right
4. **Image Gallery** → `RoomDetailGallery` (full-width swipeable gallery)
5. **About this Property** → description + house rules (if set)
6. **Amenities Included** → grid of amenity badges with icons
7. **Nearby Places** → landmark + owner-added nearby places (library, school, shop, hospital, transport, coaching) with category icons
8. **Location Map** → `RoomMap` (interactive Leaflet map, geocoded from address)
9. **Rate this Room** → `StarRating` (1-5 stars, saves to `room_ratings` table). If not logged in → shows "Sign In to Rate" button

**Right Sidebar (Owner Info Card):**
- Owner photo, name, "Identity Verified" badge
- Room Type + Deposit info
- **`Request Booking` button** → `RequestBookButton` component
- **`Contact Owner` button** → `ContactOwnerButton` component
- Kanelijo Protection trust banner

### Request Booking Button
**File:** `src/components/rooms/RequestBookButton.tsx`

**Behavior:**
- If not logged in → redirects to `/login`
- If logged in → opens booking form overlay
- On submit → `isSubmitting` state → spinner, button disabled
- Saves booking request to `booking_requests` table in Supabase

### Contact Owner Button
**File:** `src/components/rooms/ContactOwnerButton.tsx`

**Behavior:**
- If not logged in → redirects to `/login`
- If logged in → reveals owner's phone number
- Logs inquiry to `inquiries` table in Supabase (so owner can see who contacted them)
- Owner's phone is only shown after clicking

---

## 📋 LIST ROOM PAGE (`/list-room`)

**File:** `src/app/list-room/page.tsx` + `ListRoomForm.tsx`

**Access Control (server-side):**
| User | Outcome |
|---|---|
| Not logged in | → `/login?message=...` |
| Student (role ≠ owner) | → `/become-a-host` (identity verification) |
| Owner (role = owner) | ✅ Allowed through |

**Form:** Multi-step, fully validated
- Step 1: Title, room type, rent/month, security deposit, description
- Step 2: Address, landmark, GPS location (mandatory map pin)
- Step 3: Amenities selection (WiFi, AC, Parking, Kitchen, Attached Bathroom, TV, etc.)
- Step 4: Photo upload (exactly 5 photos — cover + 4 others, supports gallery + camera)
- Step 5: Nearby places (optional: add library, school, shop, hospital, transport, coaching)

**Submit Button:** `isSubmitting` loading state. On success → room created in Supabase, redirect to dashboard.

---

## 🆔 BECOME A HOST (`/become-a-host`)

**File:** `src/app/become-a-host/page.tsx`

Student identity verification to become a Room Owner. 2-step flow:

**Step 1:**
- Phone number input (10 digits)
- `Continue to Verification` button (disabled until 10 digits entered)

**Step 2:**
- Identity document type selector (Aadhar Card / PAN Card)
- Document image upload (JPEG/PNG, max 5MB)
- Upload progress bar animation
- `Submit & Become a Host` button

**Logic:**
1. Fetches Cloudinary signature from `/api/cloudinary-sign?folder=host-documents`
2. Uploads document image to Cloudinary (`host-documents` folder)
3. Calls `upgradeToHost` server action → updates `profiles.role` to `'owner'`, saves document URL and phone
4. On success → redirects to `/list-room`

---

## 📊 DASHBOARD (`/dashboard`)

**File:** `src/app/dashboard/page.tsx` + `DashboardClient.tsx`

**Access:** Protected route (middleware redirects unauthenticated users to `/login`)

**Server fetches:**
- User profile from `profiles` table
- Rooms: If owner → owner's listings from `rooms` table; If student → saved rooms from `saved_rooms` table
- Inquiries: If owner → inquiries received on their rooms; If student → inquiries they sent

### Header (Desktop)
- Welcome message with user's first name
- **Sign Out** icon button (LogOut icon) → `supabase.auth.signOut()` → redirect to `/`

### Header (Mobile)
- Welcome message
- If **Owner** → `List Room` button (gradient) → `/list-room`
- If **Student** → `Explore` button (dark) → `/rooms`

### Sidebar Tabs
| Tab | Owner View | Student View |
|---|---|---|
| Profile Info | Edit name, phone, avatar | Same |
| Properties | Manage listings | Saved rooms |
| Inquiries | Student inquiries received | Inquiries sent |
| Booking Requests | Incoming booking requests | My bookings |
| Logout | Bottom of sidebar | Bottom of workspace (mobile) |

---

### Profile Tab
**Buttons & Actions:**
- **Avatar photo** → click to trigger file input → uploads to Supabase Storage `avatars` bucket → updates `profiles.profile_image`
- **Full Name** field (editable)
- **Mobile Number** field (editable)
- **Email** (read-only, from Supabase Auth)
- **Account Role** (read-only: Room Owner / Student Seeker)
- **Save Profile Changes** button → `isSaving` loading state → calls `updateProfile` server action

---

### Properties Tab (Owner)
- Lists all owner's rooms with thumbnail, type, status badge (Available/Occupied), title, address, price
- **View** button → `/rooms/[id]`
- **Edit** button → opens `EditRoomModal` overlay
- **Delete** button → `confirm()` dialog → calls `deleteRoom` server action → page reloads

**Edit Room Modal (`EditRoomModal.tsx`):**
- Full form to update room details
- **Save Changes** button → `isSubmitting` state → calls `updateRoom` server action

**Empty state:** "List a Room" button → `/list-room`

---

### Properties Tab (Student)
- Lists all saved rooms with thumbnail, title, address, price
- **View** button → `/rooms/[id]`

**Empty state:** "Find Rooms" button → `/rooms`

---

### Inquiries Tab (Owner)
- Lists student inquiries on their listings
- Shows student name, profile photo, room name
- **Call** link → `tel:` link with student's phone
- **WhatsApp** link → `https://wa.me/91{phone}` (opens WhatsApp in new tab)

### Inquiries Tab (Student)
- Lists inquiries the student sent
- Shows room thumbnail, title, address
- **View** button → `/rooms/[id]`

---

### Bookings Tab
**File:** `src/components/dashboard/BookingsTab.tsx`

- **Owner view:** Incoming booking requests from students (approve/reject actions)
- **Student view:** Booking requests they submitted and their status

---

## 📧 CONTACT PAGE (`/contact`)

**File:** `src/app/contact/page.tsx`

Client-side form connected to Supabase.

**Form Fields:**
- First Name (required)
- Last Name (optional)
- Email (required)
- Subject (dropdown: General Inquiry / Report a Property or User / Listing Help / Join the Team / Feature Request)
- Message (required)

**Submit Button:** `isSubmitting` state → spinner → "Sending..."

**Logic:**
1. Validates required fields
2. Inserts into `contact_messages` Supabase table
3. On success → shows animated success screen with confirmation email
4. "Send Another Message" button → resets form

**Right sidebar:** Contact details (email, WhatsApp, phone, address)

---

## 💬 FEEDBACK WIDGET (Global)

**File:** `src/components/layout/FeedbackWidget.tsx`  
**Mounted in:** `src/app/layout.tsx` (available on every page)

**Trigger:** Floating gradient button (bottom-right corner) — `MessageSquarePlus` icon + "Feedback" text

**Auto-hide:** Uses `IntersectionObserver` on the footer element. Widget auto-disappears when the footer scrolls into view (prevents overlap with footer links).

**Popup form:**
- **Type selector:** 🐛 Bug Report / ✨ Feature Request / 💬 General Feedback (toggle buttons)
- **Message** (required, textarea)
- **Email** (required — mandatory for follow-up)
- Submit → `isSubmitting` spinner

**Logic:**
1. Validates message and email
2. Inserts to `feedback` Supabase table with `{ type, message, email }`
3. Shows success animation with "Thanks a lot! 🎉" message
4. Auto-closes popup after 2.5 seconds

---

## 🦶 FOOTER

**File:** `src/components/layout/Footer.tsx`

**Layout:** 4-column grid on desktop, stacks to: Brand row + 3 columns always side-by-side on mobile

**Brand Section:**
- Logo + "Kanelijo" wordmark → links to `/`
- Tagline text
- Social buttons (always in one row, never wrap):
  - YouTube → external, new tab
  - Instagram → external, new tab
  - WhatsApp → external, new tab

**3 Link Columns (always side-by-side, even on mobile):**

| Explore | Partners | Contact |
|---|---|---|
| Find Room → `/rooms` | List Property → `/list-room` | Contact Us → `/contact` |
| Study Spaces → `/coming-soon` | Trust & Safety → `/trust-and-safety` | Privacy Policy → `/privacy` |
| Nearby Shops → `/coming-soon` | Join the Team → `/join` | Terms of Service → `/terms` |

**Bottom bar:** © year + Sehore address

---

## 🔏 TRUST & SAFETY (`/trust-and-safety`)

**File:** `src/app/trust-and-safety/page.tsx`

- How Kanelijo protects users (verified owners, real locations, secure data)
- Our Promises (free starter listings, no fake listings, private phone numbers, student-first design)
- Community Rules (for seekers + for owners + what gets you banned + how to report)
- Report a Problem section with email links + WhatsApp Support button (external, new tab)

---

## 📄 LEGAL PAGES

### Privacy Policy (`/privacy`)
**File:** `src/app/privacy/page.tsx`

9 sections: Information We Collect · How We Use It · Data Sharing · Storage & Security · Your Rights · Cookies · Children's Privacy · Policy Changes · Contact

### Terms of Service (`/terms`)
**File:** `src/app/terms/page.tsx`

11 sections: Acceptance · Who Can Use · Listing Rules · Student Rules · Payments · Prohibited Activities · Intellectual Property · Disclaimers & Liability · Account Termination · Governing Law · Contact

---

## 🗺️ MAP COMPONENTS

### InnerMap
**File:** `src/components/maps/InnerMap.tsx`

- Uses React-Leaflet + OpenStreetMap tiles (CARTO light theme)
- Auto-geocodes room addresses via OpenStreetMap Nominatim API (free, no API key)
- Shows price bubble markers for rooms
- Map popup on click: room photo, type, address, price, **View** link → same-window
- Nearby places shown as orange icon markers (library, school, shop, hospital, transport, coaching)

### RoomMap
**File:** `src/components/maps/RoomMap.tsx`

Wrapper around `InnerMap` with dynamic import (no SSR) for Leaflet compatibility

---

## 🧩 KEY REUSABLE COMPONENTS

### SubmitButton
**File:** `src/components/ui/SubmitButton.tsx`

- Uses `useFormStatus` from `react-dom`
- When form is submitting: disables button, shows `Loader2` spinner + pending text (e.g., "Signing In...", "Creating Account...")
- Used on: Login, Signup forms (server action forms)

### BackButton
**File:** `src/components/ui/BackButton.tsx`

- Calls `router.back()` — goes to previous page in history stack
- Never goes directly to homepage — respects full navigation history
- Used on: Room Detail page, List Room page

### LikeButton
**File:** `src/components/rooms/LikeButton.tsx`

- Heart icon toggle
- Upserts/deletes from `saved_rooms` table
- Optimistic UI update

### ShareButton
**File:** `src/components/rooms/ShareButton.tsx`

- Uses Web Share API on mobile
- Falls back to clipboard copy on desktop

### StarRating
**File:** `src/components/rooms/StarRating.tsx`

- 1–5 star interactive rating
- Saves to `room_ratings` table
- Also used in read-only mode on room cards

### ProfileCompletionGate
**File:** `src/components/auth/ProfileCompletionGate.tsx`

- Wraps the entire layout
- Checks if logged-in user has incomplete profile → redirects to `/complete-profile`

### AppPromoBanner
**File:** `src/components/layout/AppPromoBanner.tsx`

- Mobile-only banner promoting the Kanelijo app

---

## 🗄️ DATABASE SCHEMA (Supabase)

### `profiles`
| Column | Type | Notes |
|---|---|---|
| id | uuid (FK auth.users) | Primary key |
| full_name | text | |
| phone | text | |
| role | text | `'student'` or `'owner'` |
| profile_image | text | Cloudinary/Supabase URL |
| document_url | text | Identity document (owners) |
| document_type | text | Aadhar Card / PAN Card |

### `rooms`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| owner_id | uuid (FK profiles) | |
| title | text | |
| description | text | |
| room_type | text | Single / Shared / PG / etc. |
| rent_monthly | int | |
| security_deposit | int | |
| address | text | |
| landmark | text | |
| latitude | float | GPS |
| longitude | float | GPS |
| images | text[] | Cloudinary URLs (min 5) |
| amenities | text[] | WiFi, AC, Parking, etc. |
| rules | text | House rules |
| nearby_places | jsonb | [{name, category, distance}] |
| status | text | `'Available'` or `'Occupied'` |
| created_at | timestamptz | |

### `saved_rooms`
| Column | Type |
|---|---|
| id | uuid |
| user_id | uuid (FK profiles) |
| room_id | uuid (FK rooms) |

### `inquiries`
| Column | Type |
|---|---|
| id | uuid |
| room_id | uuid (FK rooms) |
| student_id | uuid (FK profiles) |
| owner_id | uuid (FK profiles) |
| created_at | timestamptz |

### `booking_requests`
| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| room_id | uuid | |
| student_id | uuid | |
| owner_id | uuid | |
| status | text | pending/approved/rejected |
| monthly_rent | int | |
| created_at | timestamptz | |

### `room_ratings`
| Column | Type |
|---|---|
| id | uuid |
| room_id | uuid |
| user_id | uuid |
| rating | int (1–5) |

### `contact_messages` ← NEW
| Column | Type |
|---|---|
| id | uuid |
| first_name | text |
| last_name | text |
| email | text |
| subject | text |
| message | text |
| created_at | timestamptz |

### `feedback` ← NEW
| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| type | text | bug / feature / general |
| message | text | |
| email | text | Required |
| created_at | timestamptz | |

---

## 🔑 USER ROLE WORKFLOWS

### STUDENT / SEEKER Flow
```
Signup (role=student) → Verify OTP → Complete Profile
→ Browse Rooms (/rooms)
→ Room Detail → Contact Owner (logs inquiry) / Request Booking
→ Dashboard: Profile | Saved Rooms | Inquiries Sent | My Bookings
→ If clicks "List Property": redirected to /become-a-host
```

### OWNER Flow
```
Signup (role=owner) → Verify OTP → Complete Profile
OR: Student completes /become-a-host → role upgraded to owner

→ Dashboard: Profile | My Listings | Inquiries Received | Booking Requests
→ "List New Room" button → /list-room (multi-step form)
→ Edit listing → EditRoomModal
→ Delete listing → confirm dialog → deleted from DB
→ See which students contacted them in Inquiries tab
```

### BECOME-A-HOST Flow (Student → Owner)
```
Student clicks "List Property" (footer / any link)
→ /list-room page server check: role ≠ owner
→ redirect to /become-a-host

/become-a-host:
Step 1: Enter phone number
Step 2: Upload Aadhar/PAN to Cloudinary
→ upgradeToHost() server action:
   - Updates profiles.role = 'owner'
   - Saves document URL
   - Saves phone number
→ redirect to /list-room ✅
```

---

## ⚡ PERFORMANCE & UX

- **Loading bar:** `nextjs-toploader` (red, `#E83A30`) on every page transition
- **Skeleton loading:** `loading.tsx` files for all major routes
- **Icon System:** Powered globally by Font Awesome Kit (`https://kit.fontawesome.com/e719864575.js`). Do not use AI generated SVGs or default icons; always use Font Awesome classes (`fa-solid`, `fa-brands`, `fa-regular`).
- **Image CDN:** Cloudinary (with Next.js image optimization)
- **Preventing double-submit:**
  - Server action forms (login/signup): `SubmitButton` uses `useFormStatus`
  - Client forms (OTP, profile save, booking, edit room, contact, feedback): inline `isLoading`/`isSubmitting` state
- **Back button:** All back navigation uses `router.back()` — history is always preserved
- **Same-window navigation:** All internal links use Next.js `<Link>` (no `target="_blank"` on internal pages)
- **External links** (YouTube, Instagram, WhatsApp, wa.me): `target="_blank"` with `rel="noopener noreferrer"`

---

## 🌐 API ROUTES

### `/api/cloudinary-sign`
- Returns a signed Cloudinary upload signature for secure direct uploads
- Accepts `?folder=` query param
- Used by: room photo upload, host document upload

---

## 📱 MOBILE-FIRST RULES

1. All layouts are mobile-first (Tailwind `sm:`, `md:`, `lg:` breakpoints)
2. Footer always shows 3 columns side-by-side even on smallest screens (`grid-cols-3` fixed)
3. Social buttons always in one row (`flex` with `whitespace-nowrap`)
4. Dashboard: sidebar collapses to top row on mobile; List/Explore button visible in mobile header
5. `FeedbackWidget` popup is full-width on mobile (`w-[calc(100vw-2rem)]`), fixed width on desktop (`w-80`)
6. `AppPromoBanner` is mobile-only
