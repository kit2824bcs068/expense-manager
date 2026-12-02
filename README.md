# Expense Manager

A full-stack expense tracker where users register, log in, and manage their own expenses with filters and a monthly chart.

## Features
- User registration and login with JWT authentication
- Passwords hashed with bcrypt
- Add, edit, delete expenses (each user sees only their own data)
- Filter expenses by date range
- Monthly totals bar chart

## Tech Stack
- **Frontend:** React (Vite), React Router, Axios, Recharts
- **Backend:** Node.js, Express
- **Database:** PostgreSQL (composite index on user_id and expense_date)

## API Endpoints
| Method | Route | Description |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login, returns JWT |
| GET | /api/expenses | List expenses (optional from/to) |
| POST | /api/expenses | Add expense |
| PUT | /api/expenses/:id | Edit expense |
| DELETE | /api/expenses/:id | Delete expense |
| GET | /api/expenses/summary | Monthly totals |

## Database Schema
Tables: `users`, `categories`, `expenses`.

## Run Locally

**1. Database:** create a PostgreSQL database named `expense_manager` and create the tables from the schema.

**2. Backend:** in `server/`, create a `.env` file:

```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=expense_manager
JWT_SECRET=your_secret
```

Then run:

```
cd server
npm install
npm run dev
```

**3. Frontend:** in a new terminal:

```
cd client
npm install
npm run dev
```

**4.** Open http://localhost:5173
