# Sahulat

One app for everyday services: home services, health appointments, bills and tutoring.
Built for FemHack 2026, task MWAD-F (Sahulat Platform: MERN + Socket.IO).

Customers book services, providers manage jobs in real time, and admins run the marketplace.
Every protected action is checked on the backend by role and ownership.

## Features

| Task | What is built |
|---|---|
| Auth and RBAC | JWT login, bcrypt hashing, roles Customer / Provider / Admin, admin sign-up only with an invite code, middleware checks role and ownership |
| Provider management | Provider applies with documents (Multer), admin verifies or rejects, Verified badge and Trust Score shown to customers |
| Booking lifecycle | Tracking number SH-2026-0001, statuses Requested, Accepted, On the way, In Progress, Completed, Cancelled, status history that is only ever appended |
| Real time | JWT-authenticated Socket.IO, live status changes, new-job alerts, notifications stored in MongoDB with unread count and mark-as-read |
| Wallet payment | Simulated wallet, idempotent payments (no double charge on retry), receipt page per booking |
| Admin dashboard | Bookings by status, category and area, simulated revenue, search and filters |
| Stretch | QR code on receipt opening a public tracking page, reviews with rating aggregation, CSV export |

## Tech stack

React + Vite, Tailwind CSS v4, React Router, Context API, Axios, React Hook Form,
Node.js + Express, JWT, bcryptjs, Socket.IO, Multer, MongoDB + Mongoose.

## Architecture

```mermaid
flowchart LR
  A[React + Vite client] -- REST + JWT --> B[Express API]
  A -- WebSocket + JWT --> C[Socket.IO server]
  B --> D[(MongoDB Atlas)]
  C --> D
  B --> E[uploads folder via Multer]
  B -- emits events --> C
```

## Run it locally

You need Node.js 18 or newer and a MongoDB connection string (MongoDB Atlas works).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env      # then put your MongoDB link in MONGO_URI
npm run seed              # creates demo users and providers
npm run dev               # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev               # http://localhost:5173
```

### Seeded accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@sahulat.com | admin123 |
| Customer | customer@sahulat.com | customer123 |
| Provider | provider1@sahulat.com to provider6@sahulat.com | provider123 |

Admin invite code for new admin sign-ups: `SAHULAT-ADMIN-2026`.

## Demo script (one booking from request to completion)

1. Open two browser windows. Log in as the customer in one and as `provider2@sahulat.com` in the other.
2. Customer: Find a service, pick "AC Repair and Service", request a booking.
3. Provider: a toast and a notification appear instantly. Open the job and mark it Accepted, On the way, In Progress, Completed.
4. Customer: the stepper moves live on every change. Pay from the wallet and open the receipt.
5. Admin: log in and open the dashboard to see the booking in the charts and revenue.

## Security notes

- Passwords are hashed with bcrypt. Tokens expire in 7 days.
- `protect` checks the JWT on every private route. `allowRoles` checks the role. Booking and receipt routes also check ownership.
- Payment uses an `Idempotency-Key` header plus a unique database index, and the Unpaid to Paid switch is one atomic update.
- Booking history has no edit or delete route.
- Uploads accept only PDF, JPG and PNG up to 5 MB.
- Secrets live in `.env`, which is git-ignored.

## AI tools declaration

AI coding assistant used: Claude (Anthropic) helped generate and explain parts of the code.
I reviewed the code and can explain every file.

## Known limitations

- Uploaded documents are stored on the local `uploads` folder and are served publicly by link. In production they should go to private storage.
- Wallet money is simulated. No real payment gateway is connected.
- Socket.IO runs on a single server instance. Scaling would need a Redis adapter.
- The login token is kept in the browser's localStorage.
- Provider availability calendar and PDF export are not built.
