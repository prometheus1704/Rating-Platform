# RateStore – Store Rating Platform

A full-stack web application where users can submit ratings (1–5) for stores. Built with **React**, **Node.js/Express**, and **PostgreSQL**.

---

## Project Structure

```
store-rating-app/
├── backend/               # Express.js REST API
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js      # pg Pool connection
│   │   │   ├── schema.sql       # DB schema + seed admin
│   │   │   └── initDb.js        # Schema runner
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── adminController.js
│   │   │   ├── storeController.js
│   │   │   └── ownerController.js
│   │   ├── middleware/
│   │   │   ├── auth.js          # JWT verify + role guard
│   │   │   └── validate.js      # express-validator helper
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── admin.js
│   │   │   ├── stores.js
│   │   │   └── owner.js
│   │   └── index.js             # Express app entry
│   ├── .env.example
│   └── package.json
│
└── frontend/              # React SPA
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── ProtectedRoute.js
    │   │   ├── Sidebar.js
    │   │   └── UI.js            # Shared components
    │   ├── context/
    │   │   └── AuthContext.js   # Auth state + JWT
    │   ├── pages/
    │   │   ├── admin/
    │   │   │   ├── AdminDashboard.js
    │   │   │   ├── AdminUsers.js
    │   │   │   └── AdminStores.js
    │   │   ├── user/
    │   │   │   └── StoresPage.js
    │   │   ├── owner/
    │   │   │   └── OwnerDashboard.js
    │   │   ├── shared/
    │   │   │   └── ProfilePage.js
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   └── NotFoundPage.js
    │   ├── utils/
    │   │   └── api.js           # Axios instance
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

---

## Prerequisites

- Node.js v18+
- PostgreSQL 14+
- npm or yarn

---

## Setup

### 1. Database

```sql
-- In psql or pgAdmin, create the database:
CREATE DATABASE store_rating_db;
```

### 2. Backend

```bash
cd backend
npm install

# Copy and fill in your env
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_db
DB_USER=postgres
DB_PASSWORD=your_pg_password
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
INIT_DB=true          # set to true ONLY on first run to run schema.sql
CLIENT_ORIGIN=http://localhost:3000
```

```bash
# First run – initializes schema and seeds the default admin
npm run dev

# After schema is created, set INIT_DB=false to avoid re-running schema on restart
```

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

App opens at **http://localhost:3000**

---


### 4. Dummy values for store owner

```bash dummy values for store owner creation
INSERT INTO users (name, email, password, address, role)
VALUES
  ('Alice Johnson', 'alice.store@example.com', '$2b$10$Q9QfY8h9Zkz1pQk7jXwV9uYwGZfTnZkQhQk7jXwV9uYwGZfTnZk7j', '123 Market Street, New York, NY', 'store_owner'),
  ('Bob Smith', 'bob.store@example.com', '$2b$10$7hQk7jXwV9uYwGZfTnZk7jQ9QfY8h9Zkz1pQk7jXwV9uYwGZfTnZk', '456 Commerce Ave, Los Angeles, CA', 'store_owner'),
  ('Carla Davis', 'carla.store@example.com', '$2b$10$TnZk7jXwV9uYwGZfQ9QfY8h9Zkz1pQk7jXwV9uYwGZfTnZk7jXwV9', '789 Retail Road, Chicago, IL', 'store_owner'),
  ('David Lee', 'david.store@example.com', '$2b$10$YwGZfTnZk7jXwV9uQ9QfY8h9Zkz1pQk7jXwV9uYwGZfTnZk7jXwV9', '321 Shop Lane, Houston, TX', 'store_owner'),
  ('Ella Martinez', 'ella.store@example.com', '$2b$10$Zkz1pQk7jXwV9uYwGZfTnQ9QfY8h9Zk7jXwV9uYwGZfTnZk7jXwV9', '654 Boutique Blvd, Miami, FL', 'store_owner');
```


---
## Default Login

| Role  | Email | Password |
|-------|-------|----------|
| Admin | admin@storerating.com | 1234aA@5678 |

> Change this password immediately after first login.

---

## API Endpoints

### Auth  `POST /api/auth/...`
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | /register | Normal user signup | Public |
| POST | /login | Login (all roles) | Public |
| PUT | /change-password | Update own password | Any role |
| GET | /me | Get current user | Any role |

### Admin  `GET|POST /api/admin/...`
| Method | Path | Description |
|--------|------|-------------|
| GET | /dashboard | Platform stats |
| GET | /users | List users (filter + sort) |
| GET | /users/:id | User detail |
| POST | /users | Create user/admin/store_owner |
| GET | /stores | List stores (filter + sort) |
| POST | /stores | Create store |
| GET | /store-owners | Store owner dropdown list |

### Stores  `/api/stores/...`
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | / | List stores with user's rating | Any role |
| POST | /:id/ratings | Submit or update rating | User only |

### Owner  `/api/owner/...`
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | /dashboard | Store info + rater list | Store Owner |

---

## User Roles

| Role | Can Do |
|------|--------|
| **Admin** | Add users/stores/admins, view dashboard stats, filter all listings |
| **User** | Register, browse stores, submit/update ratings 1–5, change password |
| **Store Owner** | View their store's average rating and list of raters, change password |

---

## Validation Rules

| Field | Rule |
|-------|------|
| Name | 20–60 characters |
| Address | Max 400 characters |
| Password | 8–16 chars, ≥1 uppercase, ≥1 special character |
| Email | Standard email format |
| Rating | Integer 1–5 |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express 4 |
| Database | PostgreSQL with `pg` driver |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Validation | express-validator (backend), custom (frontend) |

---