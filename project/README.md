# ⚡ TaskAPI — Scalable REST API with JWT Auth & RBAC

A production-ready full-stack task management system built with the MERN stack, featuring JWT authentication, role-based access control, input validation, Swagger documentation, and a React frontend.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Validation | express-validator |
| Docs | Swagger (OpenAPI 3.0) |
| Security | Helmet, CORS, Rate Limiting |
| Logging | Winston + Morgan |
| Frontend | React.js + React Router |
| HTTP Client | Axios |

---

## 📁 Project Structure

```
project/
├── backend/
│   ├── src/
│   │   ├── config/        # DB connection, Swagger config
│   │   ├── controllers/   # Business logic (auth, tasks, admin)
│   │   ├── middleware/    # JWT auth guard, error handler
│   │   ├── models/        # Mongoose schemas (User, Task)
│   │   ├── routes/        # Versioned API routes (/api/v1/...)
│   │   ├── utils/         # Winston logger
│   │   ├── validators/    # express-validator chains
│   │   └── server.js      # Express app entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── context/       # AuthContext (global auth state)
    │   ├── services/      # Axios API client with interceptors
    │   └── App.jsx        # All pages & components
    └── package.json
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js >= 16
- MongoDB running locally or MongoDB Atlas URI

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env and set your MONGO_URI and JWT_SECRET

# Start development server
npm run dev

# Server runs at http://localhost:5000
# Swagger docs at http://localhost:5000/api-docs
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start React app
npm start

# App runs at http://localhost:3000
```

---

## 🔐 Authentication Flow

1. User registers via `POST /api/v1/auth/register` → password hashed with bcrypt (12 rounds)
2. User logs in via `POST /api/v1/auth/login` → receives signed JWT token
3. Client stores token in `localStorage`, attaches via `Authorization: Bearer <token>` header
4. Every protected route passes through `protect` middleware which verifies the JWT
5. Role-restricted routes additionally use `authorize('admin')` middleware

---

## 📡 API Endpoints

### Auth (`/api/v1/auth`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | Public |
| POST | `/login` | Login & get JWT | Public |
| GET | `/me` | Get current user | JWT |

### Tasks (`/api/v1/tasks`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get tasks (own / all for admin) | JWT |
| POST | `/` | Create task | JWT |
| GET | `/:id` | Get single task | JWT |
| PUT | `/:id` | Update task | JWT (owner/admin) |
| DELETE | `/:id` | Delete task | JWT (owner/admin) |

### Admin (`/api/v1/admin`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/stats` | Dashboard statistics | Admin |
| GET | `/users` | All users list | Admin |
| PATCH | `/users/:id/toggle` | Activate/deactivate user | Admin |

---

## 🛡️ Security Features

- **Password Hashing**: bcrypt with 12 salt rounds
- **JWT**: Signed tokens with configurable expiry
- **Helmet**: Secure HTTP headers (XSS, CSP, etc.)
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Input Validation**: express-validator on all write endpoints
- **Input Sanitization**: Trim + normalize on all string fields
- **Payload Size Limit**: 10kb max request body
- **Role Guard**: Middleware-level enforcement, not controller-level checks alone
- **Ownership Checks**: Users can only modify their own tasks

---

## 📊 Database Schema

### User
```
{
  name: String (required, 2-50 chars)
  email: String (required, unique, indexed)
  password: String (hashed, select: false)
  role: Enum ['user', 'admin'] (default: 'user')
  isActive: Boolean (default: true)
  createdAt, updatedAt: Date (auto)
}
```

### Task
```
{
  title: String (required, 3-100 chars)
  description: String (optional, max 500)
  status: Enum ['todo', 'in-progress', 'done']
  priority: Enum ['low', 'medium', 'high']
  dueDate: Date (optional)
  user: ObjectId → ref: User (indexed)
  createdAt, updatedAt: Date (auto)
}
```

---

## 📖 API Documentation

Swagger UI is auto-generated from JSDoc comments in route files.

**Access:** `http://localhost:5000/api-docs`

To authenticate in Swagger:
1. Use `/auth/login` to get a token
2. Click **Authorize** button → Enter `Bearer <your_token>`
3. All protected endpoints now work

---

## 📈 Scalability Note

See [SCALABILITY.md](./SCALABILITY.md) for the full architectural breakdown.

**Quick overview:**
- API versioning (`/api/v1/`) allows breaking changes without downtime
- Stateless JWT auth enables horizontal scaling (any server can verify tokens)
- MongoDB indexes on `user` and `email` fields for query performance
- Modular folder structure (`controllers/routes/models`) makes new modules addable in minutes
- Environment-based config for easy multi-environment deployment
- Winston logging ready for cloud log aggregation (CloudWatch, Datadog)

---

## 🐳 Docker (Optional)

```bash
# Build and run with Docker Compose
docker-compose up --build
```

Docker Compose will spin up MongoDB + Node.js backend together.

---

## 👤 Demo Credentials (for testing)

You can seed an admin user by directly inserting into MongoDB:

```js
// In MongoDB shell or Compass
use taskmanager
// Register via /api/v1/auth/register then manually set role to 'admin'
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

---

## 📦 Postman Collection

Import `TaskAPI.postman_collection.json` from the repo root.

Set environment variable `base_url = http://localhost:5000/api/v1` and `token = <your JWT>`.
