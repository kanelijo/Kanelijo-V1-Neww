# Kanelijo Project Status Report

## 1. Project Overview
Kanelijo is a premium room rental and discovery platform designed for students and room seekers. It focuses on a high-end visual aesthetic, deep user verification (Manual photo checks), and a smooth mobile-first experience.

## 2. Technical Stack
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS.
- **Backend/Database**: Supabase (PostgreSQL + Auth + Storage).
- **Design Style**: "Premium Minimalist" with glassmorphism, smooth animations, and a signature Red-to-Orange brand gradient (`#E83A30` to `#F0994E`).

## 3. Implemented Features

### 🏠 Homepage
- **Dynamic Hero**: Typewriter animation cycling through key locations.
- **Visual Depth**: Sections with 3D shadows and premium hover states.
- **Support**: PhonePe QR integration in the footer and help pages.
- **Global Branding**: Unified Navbar with a 3px brand strip on every page.

### 🔍 Search & Discovery (/rooms)
- **Room Cards**: Interactive image carousels (up to 5 images), amenities tags (WiFi, AC, etc.), and ₹price/month alignment.
- **Navigation**: "View Details" opens in a new tab for better multitasking.
- **Performance**: Client-side pagination (10 rooms initially + "View More" button).

### 📋 Property Listing (/list-room)
- **Multi-Step Form**: Fully validated 4-step flow.
- **Mandatory Requirements**:
    - Exactly 5 photos (Cover + 4 others).
    - GPS Location (Mandatory pinpointing).
    - All basic fields (Title, Rent, Description, etc.) required.
- **Photo Upload**: Supports both gallery selection and mobile camera (capture mode).

### 🔐 Authentication
- Custom-styled Login and Signup pages matching the brand aesthetic.
- Protected routes for room listing.

### 🆘 Help & Support
- Restructured layout with Support/QR section at the top.
- Dynamic FAQ accordion.

## 4. Database Schema (Supabase)
- **`rooms`**: Core property data (title, desc, rent, images[], amenities[], latitude, longitude).
- **`profiles`**: User metadata (role, phone, full_name).
- **`saved_rooms`**: Join table for user favorites.

## 5. Next Focus Areas
1. **Room Detail Page**: Polish colors to match branding (currently blue), add full-screen image gallery, and "Report" functionality.
2. **Owner Dashboard**: Interface for owners to manage, edit, or delete their listings.
3. **Coming Soon Pages**: Building out the "Libraries" and "Shops" discovery sections.
4. **Messenger**: Real-time chat between students and owners.

---
*Last Updated: 2026-03-13*
