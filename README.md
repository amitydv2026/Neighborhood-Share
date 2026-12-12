# 🏘️ Neighborhood Share

> A full-stack MERN application where neighbors lend and borrow everyday items — reducing waste and unnecessary purchases.

[![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://mongodb.com)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![GitHub](https://img.shields.io/badge/GitHub-amitydv2026-181717?logo=github)](https://github.com/amitydv2026/Neighborhood-Share)
[![API](https://img.shields.io/badge/API-Live%20on%20Render-46E3B7?logo=render)](https://neighborhood-share.onrender.com)
[![Frontend](https://img.shields.io/badge/App-Live%20on%20Vercel-000000?logo=vercel)](https://neighborhood-share-beta.vercel.app)

---

## 🌐 Live Demo

| Service | URL |
|---|---|
| **Frontend App** | https://neighborhood-share-beta.vercel.app |
| **Backend API** | https://neighborhood-share.onrender.com |

> **Note:** The backend is on Render's free tier — it spins down after 15 min of inactivity. First request may take 30–60 seconds to wake up.

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Live Demo](#-live-demo)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [API Reference](#api-reference)
- [Application Architecture](#application-architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running Tests](#running-tests)
- [Scripts](#scripts)
- [Screenshots](#screenshots)
- [AI Development Experience — Code0](#ai-development-experience--code0)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## Problem Statement

People frequently buy items they only need once or twice — a power drill, a cake tin, a camping tent. Neighbours often own exactly those items sitting idle. Neighborhood Share connects local communities: list what you can lend, borrow what you need, return it when done.

---

## Features

| Feature | Details |
|---|---|
| 🔐 Auth | JWT registration & login, bcrypt password hashing, 7-day tokens |
| 📋 Item Listings | Title, description, category, condition, **location**, optional image |
| 🔍 Browse & Search | Keyword search across title/description + category filter |
| 📬 Borrow Requests | Send a request with a message; duplicates blocked |
| ✅ Accept / Reject / Return | Accepting auto-rejects competing pending requests |
| 📞 Contact Reveal | Email and **phone number** shown to both parties **only after acceptance** |
| 🔄 Dual-party Return | Owner or borrower can mark an item returned |
| 📊 Dashboard | My Items · My Requests · Received Requests |
| 📱 Responsive UI | Tailwind CSS — works on mobile and desktop |

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js (Vite) | SPA framework |
| Routing | React Router v6 | Client-side routing |
| HTTP client | Axios | API calls + interceptors |
| Styling | Tailwind CSS | Utility-first CSS |
| Backend | Node.js + Express.js | REST API server |
| Database | MongoDB + Mongoose | Data storage + ODM |
| Auth | JWT + bcryptjs | Stateless auth + password hashing |
| Validation | express-validator | Input sanitisation |
| Security | Helmet, CORS, express-rate-limit | HTTP headers, origin restriction, brute-force protection |
| Logging | Morgan | Request logging (dev) |
| Testing | Jest + Supertest | API integration tests |
| Linting | ESLint | Code quality enforcement |

---

## API Reference

Base URL: `http://localhost:5000/api`

All protected routes require: `Authorization: Bearer <token>`

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register — name, email, phone, password |
| `POST` | `/auth/login` | Public | Login — returns JWT |
| `GET` | `/auth/me` | Private | Get current user profile |

### Items

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/items` | Private | List all items (supports `?search=` and `?category=`) |
| `GET` | `/items/my` | Private | Items listed by the authenticated user |
| `GET` | `/items/:id` | Private | Single item by ID |
| `POST` | `/items` | Private | Create a new item |
| `PUT` | `/items/:id` | Private (owner) | Update an item |
| `DELETE` | `/items/:id` | Private (owner) | Delete item + cascade-delete requests |

### Requests

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/requests` | Private | Send a borrow request |
| `GET` | `/requests/my` | Private | Requests sent by current user |
| `GET` | `/requests/received` | Private | Requests received on current user's items |
| `PUT` | `/requests/:id/accept` | Private (owner) | Accept — marks item Borrowed, rejects others |
| `PUT` | `/requests/:id/reject` | Private (owner) | Reject a pending request |
| `PUT` | `/requests/:id/return` | Private (owner or requester) | Mark item returned — restores Available status |

> **Privacy rule:** Phone numbers are only included in API responses when `request.status === 'Accepted'`. This is enforced at the database query level in `populateRequest()`, not in the UI.

### Request / Response Examples

**Register**
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "Amit Yadav",
  "email": "amit@example.com",
  "phone": "+919876543210",
  "password": "mypassword"
}
```
```json
{ "_id": "...", "name": "Amit Yadav", "email": "amit@example.com", "token": "eyJ..." }
```

**Create Item**
```bash
POST /api/items
Authorization: Bearer <token>

{
  "title": "Power Drill",
  "description": "Cordless drill, great for home use",
  "category": "Tools",
  "condition": "Good",
  "location": "Koramangala, Bangalore"
}
```

**Accept Request Response (phone revealed)**
```json
{
  "status": "Accepted",
  "requester": { "name": "...", "email": "...", "phone": "+91..." },
  "owner":     { "name": "...", "email": "...", "phone": "+91..." }
}
```

---

## Application Architecture

```
Neighborhood Resource Sharing App/
├── server/                         # Express backend
│   ├── config/
│   │   └── validateEnv.js          # Fails fast if required env vars are missing
│   ├── models/
│   │   ├── User.js                 # name, email (unique), phone, password (hashed)
│   │   ├── Item.js                 # title, description, category, condition, location, status
│   │   └── Request.js              # item ref, requester ref, owner ref, status enum
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT verify → attach req.user (excludes deleted users)
│   │   ├── validate.js             # express-validator error extractor
│   │   └── validators.js           # Validation chains for auth, items, requests
│   ├── controllers/
│   │   ├── authController.js       # register, login, getMe
│   │   ├── itemController.js       # CRUD + search/filter + cascade delete
│   │   └── requestController.js    # Create, Accept, Reject, Return + phone privacy gate
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── itemRoutes.js
│   │   └── requestRoutes.js
│   ├── tests/
│   │   ├── setup.js                # Jest setup: connects to Atlas test DB, cleans between tests
│   │   ├── app.js                  # Express app without listen() — used by Supertest
│   │   ├── auth.test.js            # 15 tests
│   │   ├── items.test.js           # 17 tests
│   │   └── requests.test.js        # 15 tests
│   ├── server.js                   # Entry: validateEnv → middleware → routes → DB connect
│   ├── .env.example
│   └── package.json
│
├── client/                         # React + Vite frontend
│   └── src/
│       ├── context/
│       │   └── AuthContext.jsx     # user state, login/logout, JWT expiry check on load
│       ├── services/
│       │   └── api.js              # Axios instance: auth header + 401 auto-logout interceptors
│       ├── components/
│       │   ├── Navbar.jsx          # Auth-aware nav
│       │   ├── ProtectedRoute.jsx  # Redirects to /login with return-URL state
│       │   └── ItemCard.jsx        # Card with broken-image fallback + location display
│       ├── pages/
│       │   ├── Home.jsx            # Landing: hero, how-it-works, category grid
│       │   ├── Login.jsx           # Email validation, redirect-back-after-login
│       │   ├── Register.jsx        # name + email + phone + password + confirm
│       │   ├── ItemList.jsx        # Search bar + category filter + responsive grid
│       │   ├── ItemDetail.jsx      # Item detail, borrow form, contact box after acceptance
│       │   ├── AddItem.jsx         # Create form with location + character counter
│       │   ├── EditItem.jsx        # Edit form, owner-only guard
│       │   └── Dashboard.jsx       # 3 tabs, inline errors, per-button loading, contact reveal
│       ├── index.css               # Tailwind directives + reusable component classes
│       └── App.jsx                 # Router + ProtectedRoute wiring
│
├── .gitignore
└── README.md
```

### Data Flow

```
Browser → React (Axios) → Express Routes → Validators → Controllers → Mongoose → MongoDB Atlas
                 ↑                                           ↓
           AuthContext                              JWT authMiddleware
         (token + expiry)                         (req.user attached)
```

### Request Status State Machine

```
                     ┌─────────┐
              ┌─────▶│ Rejected│
              │      └─────────┘
┌─────────┐   │
│ Pending │───┤
└─────────┘   │      ┌──────────┐     ┌──────────┐
              └─────▶│ Accepted │────▶│ Returned │
                     └──────────┘     └──────────┘
                   (phone revealed)  (item → Available)
```

---

## Getting Started

### Prerequisites

```
Node.js  v18+
npm      v9+
MongoDB  Atlas account (free tier) or local MongoDB 7+
```

### 1. Clone

```bash
git clone https://github.com/amitydv2026/Neighborhood-Share.git
cd Neighborhood-Share
```

### 2. Backend setup

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

Server starts at **http://localhost:5000**

### 3. Frontend setup

```bash
cd client
npm install
npm run dev
```

App opens at **http://localhost:5173**

> The Vite dev server proxies `/api/*` to `http://localhost:5000` automatically — no CORS issues in development.

---

## Environment Variables

### `server/.env`

| Variable | Required | Description |
|---|---|---|
| `MONGO_URI` | ✅ | MongoDB connection string (Atlas or local) |
| `JWT_SECRET` | ✅ | Secret key — minimum 32 characters |
| `PORT` | ✅ | Server port (default `5000`) |
| `NODE_ENV` | ✅ | `development` or `production` |
| `CLIENT_ORIGIN` | ✅ | Frontend URL for CORS (`http://localhost:5173`) |

```env
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/neighborhoodshare?retryWrites=true&w=majority
JWT_SECRET=your_secret_key_minimum_32_characters_long
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
```

### `client/.env` *(production only)*

```env
# Leave blank in development — Vite proxy handles it
VITE_API_URL=https://your-api-domain.com/api
```

---

## Running Tests

Tests run against a dedicated `neighborhoodshare_test` database on Atlas. Data is wiped after every test suite.

```bash
cd server
npm test               # run all tests
npm run test:verbose   # with detailed output per test
```

**Results (47 tests — all passing):**

```
PASS  tests/auth.test.js      (15 tests)
PASS  tests/items.test.js     (17 tests)
PASS  tests/requests.test.js  (15 tests)

Test Suites: 3 passed, 3 total
Tests:       47 passed, 47 total
```

**Coverage includes:**

- Registration edge cases: duplicate email, mixed-case email, short password, missing fields
- Login: wrong password, non-existent user, case-insensitive email
- Item CRUD: ownership enforcement (403), invalid ObjectId (400), search, category filter
- Request lifecycle: create, accept, reject, return, duplicate prevention
- State guards: cannot accept an already-accepted request, cannot return a pending request
- Auto-rejection: accepting one request rejects all others for the same item
- Dual-party return: both owner and borrower can trigger return

---

## Scripts

### Server (`/server`)

| Script | Command | Description |
|---|---|---|
| Development | `npm run dev` | Start with nodemon (auto-restart) |
| Production | `npm start` | Start with Node |
| Tests | `npm test` | Run Jest test suite |
| Lint | `npm run lint` | Run ESLint |

### Client (`/client`)

| Script | Command | Description |
|---|---|---|
| Development | `npm run dev` | Vite dev server with HMR |
| Build | `npm run build` | Production build to `dist/` |
| Preview | `npm run preview` | Preview the production build locally |

---

## Screenshots

*(Add screenshots before submitting)*

| Screen | Description |
|---|---|
| **Home** | Hero section, how-it-works, category quick-links |
| **Browse Items** | Item grid with search bar, category filter pills, location on cards |
| **Item Detail** | Item info, location, borrow request form |
| **Contact Reveal** | Green contact box showing phone + email after acceptance |
| **Add Item** | Form with location field and character counter |
| **Dashboard — My Items** | Items with status badges and location |
| **Dashboard — My Requests** | Owner contact info revealed on accepted requests |
| **Dashboard — Received** | Borrower contact info revealed on accepted requests |

---

## AI Development Experience — Code0

I used the **[Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)** throughout development. Below are the 5 specific tasks where it helped, what it generated, what I independently changed, and the final outcome.

---

### 1. API Route Scaffolding

**What I asked Code0:**
> "Generate Express route and controller structure for an Items resource with CRUD operations — authenticated routes only."

**What Code0 generated:**
- Basic `itemRoutes.js` with GET, POST, PUT, DELETE wired to empty controller functions
- Empty `itemController.js` with try/catch shells

**What I independently added:**
- `GET /api/items/my` placed **before** `/:id` to avoid Express matching `"my"` as a MongoDB ObjectId
- Ownership check: `item.owner.toString() !== req.user._id.toString()`
- Cascade delete: `Request.deleteMany({ item: req.params.id })`
- `mongoose.Types.ObjectId.isValid()` guard — returns 400 instead of Mongoose CastError 500
- `formatValidationError()` helper for clean Mongoose `ValidationError` messages

**Outcome:** 6-endpoint item API with ownership enforcement and cascade delete.

---

### 2. Mongoose Schema Design

**What I asked Code0:**
> "What is the best way to model User, Item, and Request relationships in Mongoose for a borrow/lending app?"

**What Code0 suggested:**
- ObjectId refs between models
- `enum` arrays for category, condition, status
- `pre('save')` hook for password hashing

**What I independently added:**
- `minlength`/`maxlength` on all string fields
- Email `match` regex at schema level
- `{ timestamps: true }` on all schemas
- Enum `message` strings: `'{VALUE} is not a valid category'`
- `phone` field with regex validation — stored but only returned when request is `Accepted`
- `location` field on Item schema — required, 3–100 chars

**Outcome:** Three validated schemas with meaningful error messages.

---

### 3. Protected Route Middleware (JWT)

**What I asked Code0:**
> "Generate a JWT authentication middleware for Express that extracts a Bearer token from the Authorization header."

**What Code0 generated:**
```js
const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(decoded.id);
  next();
};
```

**What I independently fixed:**
- Added `startsWith('Bearer ')` check — the generated version splits any Authorization header
- Added null-user check for deleted accounts with valid tokens
- Wrapped `jwt.verify` in try/catch — the generated code throws on tampered tokens
- Added `.select('-password')` — never attach password hash to `req.user`

**Outcome:** Middleware that handles missing tokens, invalid tokens, expired tokens, and deleted users.

---

### 4. React Auth Context + ProtectedRoute

**What I asked Code0:**
> "Create a React AuthContext with login/logout using localStorage and a ProtectedRoute for React Router v6."

**What Code0 generated:**
- Basic `AuthContext` with `user`, `login()`, `logout()`, `useEffect` to restore from localStorage
- `ProtectedRoute` returning `<Navigate to="/login" />` if no user

**What I independently added:**
- **Token expiry check on load** — decodes JWT `exp` client-side, clears session if expired:
  ```js
  const isTokenExpired = (token) => {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Date.now() >= payload.exp * 1000;
  };
  ```
- `JSON.parse` wrapped in try/catch — malformed localStorage no longer crashes the app
- **Redirect-back-after-login** via `useLocation` state — users land on their intended page
- **Axios 401 interceptor** — auto-logout globally on any expired/invalid token response

**Outcome:** Auth that handles expired tokens, storage corruption, and correct post-login redirects.

---

### 5. Debugging the Accept / Reject / Return Flow

**What I asked Code0:**
> "When a borrow request is accepted, what should happen to other pending requests for the same item?"

**What Code0 helped clarify:**
- State machine: `Pending → Accepted OR Rejected → Returned`
- Suggested `updateMany` to batch-reject competing requests

**What I independently implemented:**
- `Request.updateMany({ item: request.item, status: 'Pending', _id: { $ne: request._id } }, { status: 'Rejected' })`
- State guards with descriptive errors: `"Cannot accept a request in 'Returned' state"`
- **Extended return** to allow both owner and borrower (Code0 only suggested owner):
  ```js
  const isOwner = request.owner.toString() === userId;
  const isRequester = request.requester.toString() === userId;
  if (!isOwner && !isRequester) return res.status(403)...
  ```
- `Item.findByIdAndUpdate(request.item, { status: 'Available' })` on return

**Outcome:** Complete state machine with 15 automated tests covering every transition.

---

**Overall:** Code0 accelerated boilerplate and architecture thinking. All business logic, security rules, edge case handling, and test coverage were written and verified independently.

---

## Known Limitations

- No real-time notifications (can be added with Socket.io)
- Image upload is via URL only (Multer + Cloudinary can be added)
- No rating/review system after return
- No pagination — suitable for small communities; add `skip`/`limit` for scale
- No email verification after registration
- Location is free-text — a map picker (Google Maps / Mapbox) can be added

---

## Future Improvements

- [ ] Real-time notifications with Socket.io
- [ ] Image upload with Cloudinary
- [ ] Rating and review system after return
- [ ] Location-based filtering using coordinates
- [ ] Email verification and password reset
- [ ] Pagination on item list and request history
- [ ] Mobile app (React Native)

---

## Deployment

The app is split into two deployments — backend on **Render**, frontend on **Vercel**.

### Backend — Render

1. Go to [render.com](https://render.com) → **New Web Service**
2. Connect `amitydv2026/Neighborhood-Share`
3. Settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free
4. Add these **Environment Variables** in Render dashboard:

| Key | Value |
|---|---|
| `MONGO_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | Your secret key (min 32 chars) |
| `NODE_ENV` | `production` |
| `PORT` | `10000` |
| `CLIENT_ORIGIN` | Your Vercel frontend URL (add after step below) |

Backend live at: `https://neighborhood-share.onrender.com`

---

### Frontend — Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import `amitydv2026/Neighborhood-Share`
3. Settings:
   - **Root Directory:** `client`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add this **Environment Variable**:

| Key | Value |
|---|---|
| `VITE_API_URL` | `https://neighborhood-share.onrender.com/api` |

5. Deploy → copy your Vercel URL (e.g. `https://neighborhood-share-beta.vercel.app`)
6. Go back to **Render → Environment** and set `CLIENT_ORIGIN` to `https://neighborhood-share-beta.vercel.app`

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

Please follow the existing code style. Run `npm run lint` in both `/server` and `/client` before submitting.

---

## License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">
  Built with ❤️ using the MERN stack
</div>
