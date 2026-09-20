# StudyAlone — Claim 1-Year Free Plus & Production OTP Email Verification Implementation Plan

## Executive Summary
This document specifies the complete, end-to-end design and implementation for:
1. **Google Login / Registered User Experience**:
   - Sticky top notification banner on the dashboard (styled cleanly according to the provided visual design).
   - Profile Dropdown menu item: **"Claim 1-Year Free Plus"** (with special badge / sparkle).
   - Email verification check & badge.
2. **Dashboard Top Announcement Strip**:
   - Subtle, modern banner anchored at the top of the FocusCanvas dashboard (and sidebar top) matching the reference design:
     `Offer ends Dec 25, 2026: 1-Year Plus Plan Free for Early Bird Members` with a direct click to claim/upgrade.
3. **Production-Ready, Completely Free Email OTP Verification System**:
   - Brevo / Resend / Nodemailer configuration with 0 cost.
   - High security standards (bcrypt-hashed OTP in DB, 5-minute expiry, max 5 attempts, 60s resend cooldown, rate limiting).
   - Verification modal / dialog in the app to verify email easily.

---

## Architecture & Flow

### 1. User Journey & Claim Flow
```
User registers or signs in with Google
   │
   ├── User is on Free Tier (or hasn't claimed 1-Yr Free Plus)
   │     ├── Top banner on Dashboard appears:
   │     │     "🎉 Early Bird Offer: Claim 1 Year of Plus Free! (Valid till Dec 25, 2026)"
   │     ├── Profile Menu shows:
   │     │     "🎁 Claim 1-Year Free Plus" (Highlights with Gold/Amber badge)
   │     └── If email is not yet verified:
   │           Prompt appears: "Verify your email to secure your 1-Year Free Plus"
   │
   └── User clicks "Claim 1-Year Free Plus"
         ├── Calls POST /api/subscription/upgrade { plan: 'plus' }
         ├── Activates 1-year entitlement (valid for 365 days)
         ├── If email unverified, opens OTP Verification Modal
         └── Banner automatically disappears once claimed / active!
```

---

## 2. Dashboard Top Offer Strip (Visual Matching)

### Reference Style
- **Background**: Translucent slate/teal gradient or frosted dark glass (`bg-[#1c2930]/90` or `bg-gradient-to-r from-[#1b2b34] via-[#21353f] to-[#1b2b34]`).
- **Typography**: Clean text, right-aligned or centered offer:
  `Offer ends Dec 25, 2026: 1-Year Plus Plan for $0.00 Free` with a `Claim Free` button.
- **Dismissible / State-aware**: Only displays when `plan === 'free'` or user hasn't claimed yet. Once upgraded to `plus` or `pro`, banner hides.

---

## 3. Production-Ready OTP Email Verification

### MongoDB Model Update (`User.js`)
```js
{
  emailVerified: {
    type: Boolean,
    default: false,
  },
  emailOTP: {
    type: String, // bcrypt hashed OTP
    select: false,
  },
  emailOTPExpires: {
    type: Date,
    select: false,
  },
  emailOTPAttempts: {
    type: Number,
    default: 0,
    select: false,
  },
  emailOTPResendCooldown: {
    type: Date,
    select: false,
  }
}
```

### Security Measures:
1. **Never store plain OTP**: Generate a 6-digit cryptographically secure code (`crypto.randomInt(100000, 999999)`), hash with bcrypt salt 10 before saving to MongoDB.
2. **Expiration**: 5 to 10 minutes maximum.
3. **Attempt Limiting**: Max 5 wrong attempts before locking OTP.
4. **Resend Cooldown**: 60 seconds interval required between OTP generation requests.
5. **Rate Limiting**: Express `otpLimiter` (IP + user based) preventing spam.

### Free Email Delivery Options:
1. **Brevo (formerly Sendinblue)**:
   - **Free tier**: 300 emails/day forever (9,000 emails/month free).
   - Works immediately via SMTP with `nodemailer`.
2. **Resend**:
   - **Free tier**: 3,000 emails/month free.
   - Ultra-fast developer REST API or SMTP.
3. **Gmail SMTP (Dev fallback)**:
   - Free using standard Google App Password for instant localhost testing.

---

## 4. Step-by-Step Implementation Steps

### Backend:
1. Ensure `emailVerified` boolean exists on `User` schema (Google logins default `emailVerified: true` since Google verifies identity; email/password registrations default `false`).
2. Add backend endpoint `POST /api/auth/otp/send-verification` to send OTP to current logged-in user's email.
3. Add backend endpoint `POST /api/auth/otp/verify-email` to verify 6-digit code and set `emailVerified: true`.
4. Ensure `GET /api/auth/profile` returns `emailVerified` and `subscription`.

### Frontend:
1. **Top Announcement Strip**:
   - Create `EarlyBirdTopBanner.tsx` displayed at the top of the dashboard.
   - Triggers `PlusModal` or direct claim.
2. **ProfileDropdown Enhancement**:
   - For free tier users, display:
     `Claim 1-Year Free Plus` with a celebratory badge.
3. **Email Verification Modal**:
   - 6-box OTP input with autofocus, 60s cooldown timer, and instant verification feedback.
