# Task 1: Google Sign-In & Paystack Payment Backend

A complete NestJS backend implementation for Google OAuth authentication and Paystack payment processing. This project satisfies all requirements for Stage 7 Task 1.

## 🚀 Features

### ✅ Authentication

- Google OAuth 2.0 integration with Passport.js
- User creation/update in MongoDB
- Secure callback handling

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
   git clone https://github.com/YOUR_USERNAME/backend-stage7-task1.git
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

📡 API Endpoints
Authentication

1. GET /auth/google
   Returns Google OAuth URL for authentication.

Response:

json
{
"google_auth_url": "https://accounts.google.com/o/oauth2/v2/auth?..."
} 2. GET /auth/google/callback
Google OAuth callback endpoint. Automatically called after Google login.

Response:

json
{
"success": true,
"message": "Google authentication successful",
"user": {
"user_id": "65f4a3b2c8e9f0123456789a",
"email": "user@gmail.com",
"name": "John Doe",
"picture": "https://lh3.googleusercontent.com/..."
}
}
Payments 3. POST /payments/paystack/initiate
Initialize a new Paystack payment.

Request:

json
{
"amount": 5000,
"email": "customer@example.com"
}
Response (201 Created):

json
{
"success": true,
"message": "Payment initiated successfully",
"data": {
"reference": "TXN_1701794861234_123456",
"authorization_url": "https://checkout.paystack.com/abc123"
}
} 4. POST /payments/paystack/webhook
Paystack webhook endpoint for payment status updates.

Headers:

text
x-paystack-signature: [signature_from_paystack]
Response:

json
{
"status": true
} 5. GET /payments/:reference/status
Check transaction status.

Parameters:

refresh (optional): Set to true to fetch live status from Paystack

Example:

text
GET /payments/TXN_1701794861234_123456/status?refresh=true
Response:

json
{
"success": true,
"message": "Transaction status retrieved",
"data": {
"reference": "TXN_1701794861234_123456",
"status": "success",
"amount": 5000,
"email": "customer@example.com",
"paid_at": "2024-01-01T12:00:00.000Z",
"channel": "card",
"authorization_url": "https://checkout.paystack.com/abc123"
}
}
🧪 Testing with Postman
Import Postman Collection
Open Postman

Click "Import"

Use this collection JSON:

json
{
"info": {
"name": "Task 1 - Google Sign-In & Paystack Payment",
"schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
},
"item": [
{
"name": "1. Get Google Auth URL",
"request": {
"method": "GET",
"header": [],
"url": "http://localhost:3000/auth/google"
},
"response": []
},
{
"name": "2. Initiate Payment",
"request": {
"method": "POST",
"header": [
{
"key": "Content-Type",
"value": "application/json"
}
],
"body": {
"mode": "raw",
"raw": "{\n \"amount\": 5000,\n \"email\": \"test@example.com\"\n}"
},
"url": "http://localhost:3000/auth/google"
},
"response": []
},
{
"name": "3. Check Transaction Status",
"request": {
"method": "GET",
"header": [],
"url": "http://localhost:3000/payments/TXN_123456/status?refresh=true"
},
"response": []
},
{
"name": "4. Webhook Simulation",
"request": {
"method": "POST",
"header": [
{
"key": "Content-Type",
"value": "application/json"
},
{
"key": "x-paystack-signature",
"value": "test_signature"
}
],
"body": {
"mode": "raw",
"raw": "{\n \"event\": \"charge.success\",\n \"data\": {\n \"reference\": \"TXN_123456\",\n \"paid_at\": \"2024-12-06T10:30:00Z\",\n \"channel\": \"card\"\n }\n}"
},
"url": "http://localhost:3000/payments/paystack/webhook"
},
"response": []
}
]
}
Testing Steps:
Start the server:

bash
npm run start:dev
Test Google Auth:

Send GET http://localhost:3000/auth/google

Copy the URL from response

Open in browser to test OAuth flow

Test Payment Initiation:

Send POST http://localhost:3000/payments/paystack/initiate

Body: {"amount": 5000, "email": "test@example.com"}

Copy the reference from response

Test Status Check:

Send GET http://localhost:3000/payments/[reference]/status

Add ?refresh=true to force live check

Test Webhook (Optional):

Requires ngrok for local testing

Or use the simulation endpoint with test signature

🏗️ Project Structure
text
backend-stage7-task1/
├── src/
│ ├── auth/
│ │ ├── auth.controller.ts # Authentication endpoints
│ │ ├── auth.service.ts # User management logic
│ │ ├── google.strategy.ts # Google OAuth strategy
│ │ ├── schemas/
│ │ │ └── user.schema.ts # User MongoDB schema
│ │ └── auth.module.ts # Auth module
│ ├── payments/
│ │ ├── payments.controller.ts # Payment endpoints
│ │ ├── payments.service.ts # Payment logic
│ │ ├── schemas/
│ │ │ └── transaction.schema.ts # Transaction schema
│ │ └── payments.module.ts # Payments module
│ ├── app.module.ts # Root module
│ └── main.ts # Application entry point
├── .env.example # Environment template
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

🔍 Testing with cURL
Test Google Auth URL
bash
curl http://localhost:3000/auth/google
Test Payment Initiation
bash
curl -X POST http://localhost:3000/payments/paystack/initiate \
 -H "Content-Type: application/json" \
 -d '{"amount": 5000, "email": "test@example.com"}'
Test Status Check
bash
curl "http://localhost:3000/payments/TXN_123456/status?refresh=true"
🐛 Troubleshooting
Common Issues:
MongoDB Connection Failed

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
For issues:

Check console logs for errors

Verify MongoDB connection

Check environment variables

Ensure Google Cloud Console is properly configured

📄 License
This project is for educational purposes as part of Stage 7 Task 1.

👨‍💻 Author
[Your Name]

Submission Date: December 6, 2024

Task: Task 1 - Google Sign-In & Paystack Payment
