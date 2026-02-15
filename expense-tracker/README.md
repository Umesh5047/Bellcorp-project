# Expense Tracker — BellCorp Assessment

A MERN stack Personal Expense Tracker with Transaction Explorer.

## Tech Stack
- **Frontend**: React 18, React Router v6, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB + Mongoose
- **Auth**: JWT + bcryptjs

---

## Setup & Run

### 1. Prerequisites
- Node.js v18+
- MongoDB running on `localhost:27017`

### 2. Install dependencies
```bash
npm run install-all
```

### 3. Configure environment
Edit `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/expense_tracker
JWT_SECRET=your_secret_here
```

### 4. Run (both servers)
```bash
npm run dev
```
- Frontend → http://localhost:3000
- Backend  → http://localhost:5000

---

## Deployment

For production deployment to **Vercel (Frontend) + Render (Backend)**:

👉 **[See DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)**

Quick summary:
1. Deploy backend to Render (free)
2. Set `REACT_APP_API_URL` environment variable on Vercel
3. Redeploy frontend

---

## Features

### Auth
- Register / Login with JWT
- Protected routes (redirect to /login if not authenticated)

### Transactions (CRUD)
- Add, Edit, Delete, View
- Fields: Title, Amount, Type (income/expense), Category, Date, Notes

### Explorer (search + filter)
- Live search (debounced)
- Filter by category, type, date range, amount range
- Sort by date or amount
- Infinite scroll (loads more as you scroll)
- Empty state handling
- State preserved during browsing

### Dashboard
- Income / Expense / Balance summary
- Category breakdown with bar chart
- 5 most recent transactions

---

## Project Structure
```
expense-tracker/
├── backend/
│   ├── models/        User.js, Transaction.js
│   ├── routes/        auth.js, transactions.js
│   ├── middleware/    auth.js
│   ├── server.js
│   └── .env
└── frontend/
    └── src/
        ├── context/   AuthContext.js
        ├── components/ Layout.js, TransactionModal.js
        ├── pages/      Login, Register, Dashboard, Transactions, Explorer
        └── index.css
```
