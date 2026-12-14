# FairShare 💰

A full-stack expense splitter that reduces group debts to fewer payments.

## Features
- Register and log in with JWT authentication
- Groups for trips, flats and friends, joined with a 6-character code
- Split equally, by exact amount, percentage, shares or items
- Debt simplification with a custom max-heap
- Settle up with a UPI link or QR code, confirmed by the receiver
- Live updates with Socket.io
- Dashboard, activity log and group budget alerts
- CSV export and shareable trip summary card
- Dark and light mode

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router, Recharts |
| Backend | Node.js, Express, Socket.io |
| Database | MySQL, Prisma ORM |
| Auth | JWT, bcrypt |
| Testing | Jest |

## Screenshots
| Dashboard | Group | Balances |
|---|---|---|
| ![Dashboard](docs/dashboard.png) | ![Group](docs/group.png) | ![Balances](docs/balances.png) |

## How Debt Simplification Works
1. Calculate each member's net balance.
2. Put creditors and debtors into two max-heaps.
3. Match the largest debtor with the largest creditor.
4. Push back any remaining amount and repeat.

This runs in O(n log n) and needs at most n − 1 payments for n members. It is a greedy method, so it does not always find the absolute minimum.

## Design Decisions
- Money is stored as integer paise, so there are no floating-point errors.
- Leftover paise are distributed fairly: ₹100 ÷ 3 = 33.34, 33.33, 33.33.
- Expenses and their splits are saved in one database transaction.

## Getting Started
**Requirements:** Node.js 24 LTS and MySQL 8

### Backend
```bash
cd backend
npm install
cp .env.example .env      # add your MySQL password and a JWT secret
npx prisma migrate dev
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173

## Tests
```bash
cd backend
npm test
```

## Author
**Ashika**, B.E. Computer Science and Engineering
