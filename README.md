> **Note:** LocalePack has been retired, and its code is therefore open-sourced here. See https://github.com/seyfer/localepack.app for details. The code is licensed under the Apache License 2.0 (see [LICENSE](LICENSE)).

# Localepack AI

An AI-powered locale pack management SaaS application built with **Next.js**. Features intelligent locale pack organization, authentication, Stripe payments integration, and a comprehensive dashboard for users and teams.

This is the **frontend application** that communicates with the [api-localepack-ai](../api-localepack-ai) backend via REST API.

## Features

- AI-powered locale pack organization and categorization
- Pricing page (`/pricing`) with Stripe Checkout integration
- Dashboard for locale pack management and team collaboration
- Role-based access control (Owner and Member roles)
- Subscription management with Stripe Customer Portal
- Email/password authentication with JWT tokens
- Proxy middleware for route protection
- Activity logging for user actions
- Responsive UI with modern design

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) with Turbopack
- **Backend API**: NestJS REST API ([api-localepack-ai](../api-localepack-ai))
- **Payments**: [Stripe](https://stripe.com/)
- **UI Library**: [shadcn/ui](https://ui.shadcn.com/) with Tailwind CSS
- **Authentication**: JWT tokens (localStorage + httpOnly cookies)
- **State Management**: [SWR](https://swr.vercel.app/) for data fetching
- **Testing**: [Vitest](https://vitest.dev/) for unit testing
- **Package Manager**: npm

## Getting Started

```bash
git clone https://github.com/seyfer/localepack-ai
cd localepack-ai
npm install
```

## Running Locally

### Prerequisites

Make sure the backend API is running first. See [api-localepack-ai](../api-localepack-ai) for setup instructions.

### Setup Environment

Copy the example environment file:

```bash
cp .env.example .env.local
```

Update the `.env.local` file with your configuration:

```bash
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3000

# Stripe Configuration
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# Base URL for your application
BASE_URL=http://localhost:3001

# Google OAuth (optional, for Google Sign-In)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here
```

#### Google OAuth Configuration

To enable Google Sign-In on the login/signup pages:

1. **Get Google OAuth Credentials:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Select your project → **APIs & Services** → **Credentials**
   - Create **OAuth 2.0 Client ID** (Web application)
   - Add authorized JavaScript origins:
     - `http://localhost:3000` (development)
     - Your production domain
   - Copy the **Client ID**

2. **Update Environment Files:**
   - Add to frontend `.env.local`:
     ```bash
     NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here
     ```
   - Add to backend `.env` (see [backend README](../api-localepack-ai/README.md#google-oauth-configuration)):
     ```bash
     GOOGLE_CLIENT_ID=your_google_client_id_here
     GOOGLE_CLIENT_SECRET=your_google_client_secret_here
     ```

**Note:** The frontend only needs the Client ID (not the secret). The backend needs both.

### Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the app in action.

### Stripe Webhook Testing (Optional)

For testing Stripe webhooks locally, [install the Stripe CLI](https://docs.stripe.com/stripe-cli) and run:

```bash
stripe login

stripe listen --forward-to localhost:3000/api/v1/stripe/webhook

stripe listen --api-key "$(grep '^STRIPE_SECRET_KEY=' .env | cut -d= -f2-)" --forward-to localhost:3000/api/v1/stripe/webhook
```

## Testing

- **Unit tests**: `npm run test` (Vitest). Use `npm run test:cov` for coverage.
- **E2E tests**: `npm run test:e2e` (Playwright, FE-only with mocked API).

Before running E2E for the first time, install the browser binary:

```bash
npx playwright install chromium
```

## Testing Payments

To test Stripe payments, use the following test card details:

- Card Number: `4242 4242 4242 4242`
- Expiration: Any future date
- CVC: Any 3-digit number

## Architecture

This frontend application follows a clean architecture pattern:

- **API Client Layer** (`lib/api/`): Handles all backend communication
  - `client.ts`: Browser-side API client with automatic token refresh
  - `server.ts`: Server-side API utilities for Server Components/Actions
  - `auth.ts`: Authentication API methods
  - `users.ts`: User management API methods
- **React Hooks** (`lib/hooks/`): Custom hooks for data fetching and auth
  - `use-auth.ts`: Authentication state management with SWR

- **Server Actions** (`app/(login)/actions.ts`): Form handlers that call backend API

- **Middleware** (`proxy.ts`): Route protection based on JWT tokens

See [MIGRATION-SUMMARY.md](./MIGRATION-SUMMARY.md) for detailed documentation.

## Going to Production

When you're ready to deploy your Localepack AI application to production, follow these steps:

### Set up a production Stripe webhook

1. Go to the Stripe Dashboard and create a new webhook for your production environment.
2. Set the endpoint URL to your production API route (e.g., `https://yourdomain.com/api/stripe/webhook`).
3. Select the events you want to listen for (e.g., `checkout.session.completed`, `customer.subscription.updated`).

### Deploy to Vercel

1. Push your code to a GitHub repository.
2. Connect your repository to [Vercel](https://vercel.com/) and deploy it.
3. Follow tlint` - Run ESLint

- `npm run test` - Run unit tests
- `npm run test:cov` - Run tests with coverage report
- `npm run test:e2e` - Run E2E tests (run `npx playwright install chromium` once before first use)

## Backend Requirements

The backend must provide these endpoints:

- `POST /api/v1/auth/email/login` - Login with email/password
- `POST /api/v1/auth/email/register` - Register new user
- `POST /api/v1/auth/logout` - Logout
- `POST /api/v1/auth/refresh` - Refresh access token
- `GET /api/v1/auth/me` - Get current user
- `PATCH /api/v1/auth/me` - Update user profile/password
- `DELETE /api/v1/auth/me` - Delete user account
- `GET /api/v1/users/activity` - Get user activity logs (TODO)
- `PATCH /api/v1/users/:id/subscription` - Update user Stripe subscription (TODO)

See [MIGRATION-SUMMARY.md](./MIGRATION-SUMMARY.md) for detailed API specifications.

1. `NEXT_PUBLIC_API_URL`: Your production backend API URL
2. `BASE_URL`: Set this to your production domain
3. `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: Stripe publishable key for production
4. `STRIPE_SECRET_KEY`: Use your Stripe secret key for the production environment
5. `STRIPE_WEBHOOK_SECRET`: Use the webhook secret from the production webhook you created aboveabove.
6. `POSTGRES_URL`: Set this to your production database URL.
7. `AUTH_SECRET`: Set this to a random string. `openssl rand -base64 32` will generate one.

## Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build the application for production
- `npm run start` - Start production server
- `npm run test` - Run unit tests
- `npm run test:cov` - Run tests with coverage report
- `npm run test:e2e` - Run E2E tests (run `npx playwright install chromium` once before first use)
- `npm run db:generate` - Generate database migrations
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Drizzle Studio for database management
- `npm run db:seed` - Seed database with sample data
