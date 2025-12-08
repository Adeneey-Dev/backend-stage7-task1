# Google Sign-In & Paystack Payment API

A NestJS backend application that implements Google OAuth authentication and Paystack payment integration.

## Features

- 🔐 Google OAuth 2.0 authentication
- 💳 Paystack payment integration
- 🎫 JWT-based authentication
- 📊 Transaction management
- 🔔 Webhook support for real-time payment updates
- 🗄️ MongoDB database

## Tech Stack

- **Framework:** NestJS
- **Database:** MongoDB with Mongoose
- **Authentication:** Passport (Google OAuth & JWT)
- **Payment:** Paystack
- **Language:** TypeScript

### ✅ Payments

- Paystack payment initialization
- Webhook handling with signature verification
- Transaction status checking
- Idempotent payment requests

### ✅ Security

- Environment variable protection
- Webhook signature verification
- Input validation
- CORS configuration

## 📋 Prerequisites

- Node.js 16+
- MongoDB 4.4+
- NestJS CLI (`npm i -g @nestjs/cli`)
- Google Cloud account (for OAuth)
- Paystack account (for payments)

## 🛠️ Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/backend-stage7-task1.git
   cd backend-stage7-task1
   Install dependencies:
   ```

bash
npm install
Configure environment variables:

bash

# Copy the example environment file

cp .env.example .env
Edit .env file with your credentials:

env

# MongoDB Configuration

MONGODB_URI=mongodb://localhost:27017/stage7-backend

PORT=3000

# Google OAuth Configuration

GOOGLE_CLIENT_ID=your_google_client_id_here

GOOGLE_CLIENT_SECRET=your_google_client_secret_here

GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# Paystack Configuration

PAYSTACK_SECRET_KEY=sk_test_your_paystack_secret_key_here

PAYSTACK_WEBHOOK_SECRET=your_webhook_secret_here

## API Endpoints

### Authentication

- `GET /auth/google` - Get Google OAuth URL
- `GET /auth/google/callback` - Google OAuth callback
- `GET /auth/validate-token` - Validate JWT token

### Payments

- `POST /payments/paystack/initiate` - Initiate payment (requires JWT)
- `POST /payments/paystack/webhook` - Paystack webhook endpoint
- `GET /payments/:reference/status` - Get transaction status
- `GET /payments/my-transactions` - Get user transactions (requires JWT)

# Testing

### Test Payment Flow

1. Login with Google to get JWT token
2. Use token to initiate payment
3. Complete payment with test card: `4084084084084081`
4. Check transaction status

### Webhook Testing

For local webhook testing, use ngrok:

```bash
ngrok http 3000
```

Update webhook URL in Paystack dashboard with your ngrok URL.

🔧 Setup Instructions

1. MongoDB Setup
   bash

# Start MongoDB (Windows)

mongod

# Or using service

net start MongoDB

# Create database (automatically created on first connection)

2. Google OAuth Setup
   Go to Google Cloud Console

Create new project: Stage7-Task1-Backend

Enable "Google People API"

Create OAuth 2.0 credentials:

Application type: Web application

Authorized redirect URI: http://localhost:3000/auth/google/callback

JavaScript origin: http://localhost:3000

Copy Client ID and Client Secret to .env

3. Paystack Setup
   Go to Paystack Dashboard

Sign up and verify email

Go to Settings → API Keys & Webhooks

Copy Test Secret Key to .env

(Optional) Set up webhook for testing

## Project Structure

```
src/
├── auth/
│   ├── schemas/
│   │   └── user.schema.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── auth.module.ts
│   ├── google.strategy.ts
│   └── jwt.strategy.ts
├── payments/
│   ├── schemas/
│   │   └── transaction.schema.ts
│   ├── payments.controller.ts
│   ├── payments.service.ts
│   └── payments.module.ts
├── app.module.ts
└── main.ts
├── .env # Environment variables (not in git)
├── package.json # Dependencies
└── README.md # This file

🗄️ Database Models
User Model
typescript
{
email: string, // unique
name: string,
picture: string,
googleId: string, // unique
lastLogin: Date,
createdAt: Date,
updatedAt: Date
}
Transaction Model
typescript
{
reference: string, // unique
amount: number, // in kobo (minimum 100)
email: string,
status: 'pending' | 'success' | 'failed' | 'abandoned',
authorization_url: string,
paid_at: Date,
channel: string,
createdAt: Date,
updatedAt: Date
}
🚦 Running the Application
Development
bash
npm run start:dev
Production Build
bash
npm run build
npm run start:prod
Available Scripts
npm run start:dev - Start with hot reload

npm run build - Build for production

npm run start:prod - Run production build

npm run lint - Run ESLint

npm run test - Run tests

bash

# Check if MongoDB is running

mongosh

# Start MongoDB service (Windows)

net start MongoDB
Google OAuth Redirect URI Mismatch

Ensure redirect URI in Google Cloud Console matches exactly: http://localhost:3000/auth/google/callback

No trailing slash

Paystack 401 Unauthorized

Check PAYSTACK*SECRET_KEY starts with sk_test*

Ensure you're in Test Mode in Paystack dashboard

Port 3000 Already in Use

bash

# Find process using port 3000

netstat -ano | findstr :3000

# Kill the process

taskkill /PID [PID] /F
Missing Dependencies

bash

# Clear node_modules and reinstall

rm -rf node_modules package-lock.json
npm install
Webhook Testing with ngrok
bash

# Install ngrok

npm install -g ngrok

# Start your app

npm run start:dev

# In another terminal

ngrok http 3000

# Update Paystack webhook URL to your ngrok URL

# Example: https://abc123.ngrok.io/payments/paystack/webhook

📝 Environment Variables
Variable Description Example
MONGODB*URI MongoDB connection string mongodb://localhost:27017/stage7-backend
PORT Server port 3000
GOOGLE_CLIENT_ID Google OAuth Client ID 123...apps.googleusercontent.com
GOOGLE_CLIENT_SECRET Google OAuth Client Secret GOCSPX-...
GOOGLE_CALLBACK_URL OAuth callback URL http://localhost:3000/auth/google/callback
PAYSTACK_SECRET_KEY Paystack test secret key sk_test*...
PAYSTACK*WEBHOOK_SECRET Paystack webhook secret whsec*...
✅ Task Requirements Checklist
GET /auth/google - Return Google OAuth URL

GET /auth/google/callback - Handle OAuth callback

POST /payments/paystack/initiate - Initialize payment

POST /payments/paystack/webhook - Handle webhooks

GET /payments/{reference}/status - Check transaction status

Google OAuth 2.0 server-side flow

Paystack integration

Database persistence (MongoDB)

Webhook signature verification

Idempotent payment requests

Error handling and validation

Environment variable configuration

Postman collection for testing

📞 Support
For issues:+2348069709714
Email: Oyewolesaheed638@gmail.com

Check console logs for errors

Verify MongoDB connection

Check environment variables

Ensure Google Cloud Console is properly configured

📄 License
This project is for educational purposes as part of Stage 7 Task 1.

👨‍💻 Author
[Oyewole Saheed]

Submission Date: December 6, 2025

```
