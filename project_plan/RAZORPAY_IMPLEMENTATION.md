# StudyAlone — Razorpay Payment Gateway Implementation

> **Production-ready, scalable Razorpay integration** covering order creation, HMAC-SHA256 payment verification, webhook handling, and automatic subscription activation.

---

## Architecture Overview

```
User selects plan
     ↓
POST /api/payments/create-order   ← Creates Razorpay order in backend
     ↓
Razorpay Checkout Modal opens     ← Frontend loads checkout.js
     ↓
User pays (UPI / Card / NetBanking / Wallet)
     ↓
Razorpay calls handler()          ← Returns order_id + payment_id + signature
     ↓
POST /api/payments/verify         ← Backend verifies HMAC-SHA256 signature
     ↓
Subscription activated in MongoDB ← User upgraded to Plus/Pro/Lifetime
     ↓
(Optional) POST /api/payments/webhook  ← Server-to-server event (auto-capture)
```

---

## Environment Variables Required

Add these to your `.env` file:

```env
# Razorpay credentials
# Get from: https://dashboard.razorpay.com → Settings → API Keys
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxxxxxx    # Use rzp_live_ for production
RAZORPAY_KEY_SECRET=your_secret_key_here

# Webhook secret (optional but strongly recommended for production)
# Razorpay Dashboard → Webhooks → Create webhook → copy the secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_here
```

> **Test vs Live keys:**
> - Use `rzp_test_*` keys for development. Payments won't be charged.
> - Use `rzp_live_*` keys for production after KYC activation.

---

## Plan Pricing (INR)

| Plan     | Price    | Period    | Amount (paise) |
|----------|----------|-----------|----------------|
| Plus     | ₹799     | /year     | 79900          |
| Pro      | ₹1,499   | /year     | 149900         |
| Lifetime | ₹2,999   | one-time  | 299900         |

---

## Backend API Endpoints

### `GET /api/payments/plans` — Public
Returns available plan details and pricing.

### `POST /api/payments/create-order` — Private (auth required)
Creates a Razorpay order.

**Request body:**
```json
{ "plan": "plus" }
```

**Response:**
```json
{
  "orderId": "order_xxx",
  "amount": 79900,
  "currency": "INR",
  "keyId": "rzp_test_xxx",
  "plan": "plus",
  "description": "StudyAlone Plus — 1 Year",
  "prefill": { "name": "Ali", "email": "ali@example.com" }
}
```

### `POST /api/payments/verify` — Private (auth required)
Verifies payment signature and activates subscription.

**Request body:**
```json
{
  "razorpay_order_id": "order_xxx",
  "razorpay_payment_id": "pay_xxx",
  "razorpay_signature": "sha256_hash",
  "plan": "plus"
}
```

**Signature verification formula (HMAC-SHA256):**
```
signature = HMAC-SHA256(key=RAZORPAY_KEY_SECRET, data="order_id|payment_id")
```

### `POST /api/payments/webhook` — Public (Razorpay server calls this)
Handles server-to-server payment events. Signature is verified via `X-Razorpay-Signature` header.

**Configure in Razorpay Dashboard:**
- URL: `https://yourdomain.com/api/payments/webhook`
- Events to subscribe: `payment.captured`, `payment.failed`

---

## Frontend Components

### `<RazorpayCheckout />` — Full plan selection + payment modal

```tsx
import { RazorpayCheckout } from '@/components/billing/RazorpayCheckout';

<RazorpayCheckout
  isOpen={showCheckout}
  onClose={() => setShowCheckout(false)}
  defaultPlan="plus"
  onSuccess={() => {
    // Subscription activated, do post-payment actions
  }}
/>
```

### `<EarlyBirdClaimBanner />` — Dashboard claim banner

Automatically shown for free-plan users during the promo period (until Dec 25, 2026).

```tsx
import { EarlyBirdClaimBanner } from '@/components/billing/EarlyBirdClaimBanner';

// In Dashboard.tsx (already added)
<EarlyBirdClaimBanner />
```

---

## Security Implementation

| Security Measure | Status |
|---|---|
| HMAC-SHA256 payment signature verification | ✅ Implemented |
| Webhook `X-Razorpay-Signature` header check | ✅ Implemented |
| Raw body capture for webhook (not JSON-parsed) | ✅ Implemented |
| Rate limiting on order creation (5 req/15min) | ✅ Implemented |
| JWT `protect` middleware on all private routes | ✅ Implemented |
| Input validation via Zod schemas | ✅ Implemented |
| Receipt ID includes userId + plan (traceable) | ✅ Implemented |
| Notes field stores userId for webhook correlation | ✅ Implemented |

---

## Production Checklist

- [ ] Replace `rzp_test_*` keys with `rzp_live_*` keys
- [ ] Add `RAZORPAY_WEBHOOK_SECRET` to production env
- [ ] Register webhook URL in Razorpay Dashboard
- [ ] Enable `payment.captured` and `payment.failed` events
- [ ] Set webhook URL to `https://yourdomain.com/api/payments/webhook`
- [ ] Test with Razorpay test UPI: `success@razorpay`
- [ ] Test failure scenario with: `failure@razorpay`

---

## Email Verification (OTP) — Also Implemented

The OTP system for verifying user email addresses is also fully implemented.

### Flow
1. User registers → OTP sent automatically to email
2. User clicks "Verify Email" in TopBar dropdown / Dashboard banner
3. `EmailVerificationModal` opens (6-digit input with auto-focus)
4. `POST /api/auth/otp/send-verification` — sends OTP to current user's email
5. `PUT /api/auth/otp/verify-email` — verifies OTP, marks `emailVerified: true`

### Security
- OTP hashed with bcrypt (salt 10) before storage
- 10-minute expiry
- 60-second resend cooldown enforced on both client and server
- Max 3 failed attempts per hour (after which user must request new code)
- `crypto.randomInt()` used for cryptographically secure OTP generation
- Google OAuth users are automatically marked `emailVerified: true`

### SMTP Configuration (Free Options)
| Provider | Free Tier | Config |
|---|---|---|
| **Brevo** (recommended) | 300 emails/day | `smtp-relay.brevo.com:587` |
| **Resend** | 3,000 emails/month | `smtp.resend.com:587` |
| **Gmail** (dev only) | Unlimited | `smtp.gmail.com:587` + App Password |
