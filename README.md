# TurfZone — Turf & Court Booking Platform

TurfZone is a full-stack web application designed to simplify hourly turf and court slot booking for players, slot and booking management for turf owners, and platform-wide moderation and analytics for administrators.

---

## Problem Statement & Solution

### Problem
Finding available turf slots, avoiding double bookings, tracking payment status, and managing user roles or turf listings across separate workflows can become disorganized when handled manually or through scattered messages.

### Solution
TurfZone provides a centralized web platform with role-specific dashboards, server-enforced booking rules, online payment verification, and secure authentication so players, turf owners, and admins can each manage their workflows reliably.

---

## Roles & Permissions

1. **Player (`player`)**
   - Browse turfs with server-side search, filtering, sorting, and pagination.
   - View turf details, select available time slots, complete checkout, and track booking history and payment status.
2. **Turf Owner (`owner`)**
   - Create, view, update, and manage their own turfs and approve/manage bookings for those turfs.
   - Access player booking features to book slots as a user as well.
3. **Admin (`admin`)**
   - View platform-wide statistics, monitor payments, manage all users (change roles or block/unblock accounts), and oversee turfs and bookings.

---

## Key Features

- **Authentication & Authorization:** Email/password registration and login, Google OAuth login, JWT verification on private routes, role-based access control, and post-login redirect back to the intended route.
- **CRUD & Ownership Checks:** Full create, read, update, and delete operations across core collections with server-side ownership verification so users only modify their own permitted resources.
- **Listing Discovery:** Server-side search, filter, sort, and pagination on the main listing view.
- **Booking & Checkout Flow:** Browse turfs, open details, book a slot, complete online payment verification on the server, track booking statuses, and prevent double bookings.
- **Responsive UI & States:** Mobile, tablet, and desktop layouts with loading, empty, and error states, plus resilient handling when reloading private routes.

---

## Tech Stack

- **Frontend:** Next.js, React, Tailwind CSS, `@react-oauth/google`
- **Backend:** Node.js, Express.js, JWT, `google-auth-library`, `cookie-parser`, `cors`
- **Database:** MongoDB
- **Deployment:** Vercel (Client & Server)

---

## Live Links & Repositories

- **Live Client:** `<https://your-client-url.vercel.app>`
- **Live Server:** `<https://your-server-url.vercel.app>`
- **Client GitHub Repository:** `<https://github.com/your-username/turfzone-client>`
- **Server GitHub Repository:** `<https://github.com/your-username/turfzone-server>`

---

## Test Login Credentials

> Replace these placeholders with actual test accounts created for evaluation (and avoid committing real production secrets).

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Admin** | `<admin-test@example.com>` | `<AdminPassword123!>` | Full admin dashboard & user management |
| **Owner** | `<owner-test@example.com>` | `<OwnerPassword123!>` | Turf & booking management |
| **Player** | `<player-test@example.com>` | `<PlayerPassword123!>` | Slot booking & booking history |

---

## Token Storage: Why `HttpOnly` Cookies Instead of `localStorage`

Tokens are stored in **`HttpOnly`, `Secure`, `SameSite` cookies** rather than `localStorage`:

- **XSS Protection:** `HttpOnly` cookies cannot be read by client-side JavaScript (`document.cookie` or `localStorage`), reducing the risk of token theft if a cross-site scripting (XSS) vulnerability ever occurs.
- **Transport & Cross-Site Rules:** In production over HTTPS, `Secure: true` ensures the cookie is sent only over encrypted connections, while `SameSite` and `credentials: "include"` control cross-origin requests cleanly.

---

## Key Design Decisions

1. **Hierarchical Role Access (`Admin > Owner > Player`) with Server-Side Enforcement**
   - Admins need visibility across the platform to support users and audit activity, while owners can also book slots like players. At the same time, sensitive actions and admin routes remain guarded on the server so unauthorized roles cannot call restricted endpoints even with a valid token.
2. **Serverless-Safe Database Connection (`connectDB` Middleware)**
   - Because the backend runs in a serverless environment where function instances can start cold or be reused across requests, ensuring the database connection is initialized before handling routes prevents `Database not initialized` errors.

---

## Environment Variables Setup

### Server (`.env`)
- `PORT`
- `NODE_ENV`
- `MONGODB_URI` / database configuration variables
- `JWT_SECRET`
- `CLIENT_URL`
- `GOOGLE_CLIENT_ID`
- Payment gateway sandbox keys (if applicable)

### Client (`.env.local`)
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`

