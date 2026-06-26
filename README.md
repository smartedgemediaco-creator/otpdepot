# OTPDepot Nigeria — SMS Activation Marketplace

A production-ready web application that aggregates SMS activation providers for Nigerian users. Purchase temporary phone numbers and receive SMS verification codes without foreign cards, cryptocurrency, or direct accounts with international SMS providers.

**Part of the Àfárà Digital Solutions product suite.**

---

## Architecture

```
sms-activation/
├── src/
│   ├── app/                    # Next.js App Router pages & API
│   │   ├── api/
│   │   │   ├── auth/           # Register, login, logout, me
│   │   │   ├── activations/    # Search, buy, check-otp, list
│   │   │   ├── paystack/       # Initialize payment, webhook
│   │   │   ├── exchange-rate/  # Live USD→NGN rate
│   │   │   ├── services/       # Supported services list
│   │   │   ├── countries/      # Supported countries list
│   │   │   └── admin/          # Stats, activations, providers, users
│   │   ├── dashboard/          # User dashboard
│   │   ├── admin/              # Admin dashboard
│   │   ├── login/              # Sign in page
│   │   ├── register/           # Sign up page
│   │   ├── page.tsx            # Landing page
│   │   └── layout.tsx          # Root layout
│   ├── components/             # Reusable UI components
│   ├── lib/                    # Core utilities
│   │   ├── db.ts               # MongoDB/Mongoose connection
│   │   ├── auth.ts             # JWT auth, password hashing
│   │   ├── exchange-rate.ts    # Live forex fetching
│   │   ├── pricing.ts          # Pricing engine
│   │   ├── paystack.ts         # Paystack integration
│   │   ├── rate-limit.ts       # Redis-based rate limiting
│   │   ├── audit.ts            # Audit logging
│   │   └── redis.ts            # Redis connection
│   ├── models/                 # Mongoose schemas
│   │   ├── User.ts             # User accounts
│   │   ├── Activation.ts       # Activation sessions
│   │   ├── Settings.ts         # Platform settings
│   │   └── AuditLog.ts         # Audit trail
│   └── providers/              # SMS provider adapters
│       ├── types.ts            # Provider interface
│       ├── adapter.ts          # Provider selection logic
│       ├── smspool.ts          # SMSPool adapter
│       ├── fivesim.ts          # 5SIM adapter
│       └── smsman.ts           # SMS-Man adapter
├── proxy.ts                    # Next.js 16 proxy (middleware)
└── .env.example                # Environment variables
```

---

## Key Features

- **Multi-Provider Aggregation** — Queries SMSPool, 5SIM, and SMS-Man simultaneously, picks the cheapest
- **Paystack Payments** — Pay in Naira; no foreign cards or crypto required
- **Live Exchange Rates** — Fetches USD→NGN on every quote request
- **Pricing Engine** — Profit = max(₦500, cost × 50%), rounded up to nearest ₦10
- **Automatic Failover** — If the cheapest provider fails, tries the next; refunds if all fail
- **OTP Polling** — Real-time SMS code retrieval with 5-second polling
- **Admin Dashboard** — Revenue analytics, provider management, user bans, refunds
- **Rate Limiting** — Redis-based throttling per endpoint and IP
- **Audit Logging** — Full audit trail for all actions

---

## Tech Stack

| Category | Choice |
|----------|--------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | MongoDB + Mongoose |
| Cache / Rate Limit | Redis (ioredis) |
| Auth | JWT (httpOnly cookies) |
| Payments | Paystack |
| UI | TailwindCSS v4 |
| Email | Resend |
| SMS Providers | SMSPool, 5SIM, SMS-Man |

---

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB instance (local or Atlas)
- Redis instance (local or Upstash)
- Paystack account (test/live keys)
- API keys for SMSPool, 5SIM, and SMS-Man

### Installation

```bash
git clone <repo-url> sms-activation
cd sms-activation
npm install
```

### Environment Variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

Required variables:

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `NEXT_PUBLIC_APP_URL` | Public app URL (e.g., http://localhost:3000) |
| `PAYSTACK_SECRET_KEY` | Paystack secret key (sk_...) |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Paystack public key (pk_...) |
| `SMSPOOL_API_KEY` | SMSPool API key |
| `FIVESIM_API_KEY` | 5SIM API key |
| `SMSMAN_API_KEY` | SMS-Man API key |
| `RESEND_API_KEY` | Resend API key (optional) |
| `ADMIN_EMAIL` | Email for admin account |

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Creating an Admin User

After registering the first user, set their role to admin in MongoDB:

```javascript
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

### Build

```bash
npm run build
npm start
```

---

## API Reference

### Authentication

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Sign out |
| GET | `/api/auth/me` | Get current user |

### Activations

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/activations/search?service=&country=` | Search for available providers & pricing |
| POST | `/api/activations/buy` | Initiate purchase (returns Paystack URL) |
| POST | `/api/activations/check-otp` | Poll for OTP code |
| GET | `/api/activations` | List user's activations |
| GET | `/api/activations/[id]` | Get activation details |

### Data

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/services` | List supported services |
| GET | `/api/countries` | List supported countries |
| GET | `/api/exchange-rate` | Get live USD→NGN rate |

### Payments

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/paystack/initialize` | Get Paystack public key |
| POST | `/api/paystack/webhook` | Paystack payment webhook |

### Admin

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/admin/stats` | Platform analytics |
| GET | `/api/admin/activations` | All activations |
| POST | `/api/admin/activations` | Refund activation |
| GET | `/api/admin/providers` | Provider settings |
| PUT | `/api/admin/providers` | Update provider config |
| GET | `/api/admin/users` | List users |
| PATCH | `/api/admin/users` | Ban/unban user |

---

## Adding a New Provider

1. Create a new adapter file in `src/providers/` implementing `ProviderAdapterInterface` (see `src/providers/types.ts`)
2. Add the provider to the switch-case in `src/providers/adapter.ts`
3. Add environment variable for the new API key in `.env.example`
4. The provider will be automatically enabled (add to default settings in `Settings` model to manage via admin UI)

---

## Deployment

### Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

Environment variables must be configured in the Vercel dashboard. MongoDB Atlas and Redis (Upstash) are recommended for production.

### Important Notes

- The `proxy.ts` file handles authentication — ensure the `matcher` pattern is correct for your routes
- Webhook endpoint `/api/paystack/webhook` must be publicly accessible and configured in Paystack dashboard
- Set up proper monitoring for provider API failures and payment webhook errors
- Rate limiting uses Redis; without Redis, rate limits will be bypassed

---

## License

Proprietary — Àfárà Digital Solutions
