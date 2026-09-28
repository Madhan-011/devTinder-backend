# DevTinder Backend 🚀

The backend API for **DevTinder**, a developer networking platform that allows developers to create profiles, discover other developers, send connection requests, review incoming requests, and view accepted connections.

This repository contains the **Node.js + Express.js + MongoDB + Mongoose** backend of the DevTinder MERN application.

## 🔗 Repositories

- **Backend:** https://github.com/Madhan-011/devTinder-backend
- **Frontend:** https://github.com/Madhan-011/devTinder-frontend

---

## ✨ Features

### 🔐 Authentication

- User signup
- User login
- User logout
- Password hashing with bcrypt
- Password comparison during login
- JWT generation
- JWT stored in an HTTP cookie
- Authentication middleware for protected routes
- Authenticated user attached to `req.user`

### 👤 Profile Management

- View authenticated user's profile
- Edit profile
- Validate allowed profile fields
- Change password after verifying the current password
- Protected profile routes

Current profile-edit validation allows:

```text
firstName
lastName
email
photoUrl
gender
age
about
skills
```

> The frontend currently sends `firstName`, `lastName`, `photoUrl`, `age`, `gender`, and `about`.

### 🤝 Connection Requests

Developers can:

- Send an `interested` request
- Send an `ignored` request
- Accept an incoming `interested` request
- Reject an incoming `interested` request
- Prevent duplicate requests between two users
- Prevent a user from sending a request to themselves

Connection request statuses:

```text
ignored
interested
accepted
rejected
```

### 🔗 Connections

- Fetch accepted connections
- Populate user references with Mongoose
- Return only selected safe user fields

### 📰 Developer Feed

The feed API:

- Requires authentication
- Excludes the logged-in user
- Excludes users who already have a connection-request relationship with the logged-in user
- Supports `page`
- Supports `limit`
- Caps `limit` at 50
- Returns selected safe profile fields

---

## 🛠️ Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JavaScript
- CommonJS
- JSON Web Token (`jsonwebtoken`)
- bcrypt
- cookie-parser
- CORS
- validator
- Nodemon for development

---

## 📦 Dependencies

The current `package.json` contains:

```text
bcrypt
cookie-parser
cors
express
jsonwebtoken
mongoose
validator
```

Development uses:

```text
nodemon
```

---

## 🏗️ Project Structure

```text
devTinder-backend/
│
├── src/
│   ├── config/
│   │   └── database.js
│   │
│   ├── middlewares/
│   │   └── auth.js
│   │
│   ├── models/
│   │   ├── user.js
│   │   └── connctionRequest.js
│   │
│   ├── routers/
│   │   ├── auth.js
│   │   ├── profile.js
│   │   ├── request.js
│   │   └── user.js
│   │
│   ├── utils/
│   │   └── validation.js
│   │
│   └── app.js
│
├── apiList.md
├── package.json
├── package-lock.json
└── README.md
```

> The connection-request model file is currently named `connctionRequest.js` in the repository.

---

## 🧭 Application Architecture

```text
Client
(Postman / React Frontend)
          │
          ▼
   Express Server
          │
     ┌────┴────┐
     ▼         ▼
  Routers   Middleware
     │         │
     └────┬────┘
          ▼
     Route Logic
          │
          ▼
   Mongoose Models
          │
          ▼
       MongoDB
```

---

## 🔐 Authentication Flow

```text
Signup / Login
      ↓
Validate Credentials
      ↓
Hash / Compare Password
      ↓
Generate JWT
      ↓
Store JWT in "token" Cookie
      ↓
Authenticated Request
      ↓
userAuth Middleware
      ↓
Read Token from Cookie
      ↓
Verify JWT
      ↓
Find User by _id
      ↓
req.user
      ↓
Protected Route
```

The authentication middleware reads the JWT from:

```text
req.cookies.token
```

If no token is present, the current middleware returns:

```text
401 Please Login!
```

JWT verification errors are currently caught by the middleware's general error handler.

---

## 🔑 Password Security

### Signup

```text
Plain Password
      ↓
bcrypt.hash(password, 10)
      ↓
Password Hash
      ↓
MongoDB
```

### Login / Password Change

```text
Entered Password
      ↓
bcrypt.compare()
      ↓
Stored Password Hash
      ↓
Valid / Invalid
```

---

## 🗄️ Database Design

### User Model

| Field | Type | Current Validation / Purpose |
|---|---|---|
| `firstName` | String | Required, trimmed, 4–50 characters |
| `lastName` | String | Trimmed, max 50 characters |
| `email` | String | Required, unique, lowercase, valid email |
| `password` | String | Required, strong-password validation |
| `age` | Number | 18–100 |
| `gender` | String | `male`, `female`, `others` |
| `photoUrl` | String | URL validation, default profile image |
| `about` | String | Default text, max 1000 characters |
| `skills` | Array of strings | Maximum 10 skills |
| `createdAt` | Date | Mongoose timestamps |
| `updatedAt` | Date | Mongoose timestamps |

The `User` model also defines instance methods for:

- Generating JWTs
- Validating a user's password

### Connection Request Model

```text
ConnectionRequest
│
├── fromUserId → User
├── toUserId   → User
├── status
├── createdAt
└── updatedAt
```

The `fromUserId` and `toUserId` fields use Mongoose `ref: "User"`.

The schema also has a compound index:

```js
{ fromUserId: 1, toUserId: 1 }
```

A `pre("save")` hook prevents a user from creating a connection request to their own account.

---

## 🔗 API Endpoints

All endpoints below are currently mounted at the root of the Express application.

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/signup` | ❌ | Create a new user and issue a JWT cookie |
| `POST` | `/login` | ❌ | Validate credentials and issue a JWT cookie |
| `POST` | `/logout` | ❌ | Clear the authentication cookie |

### Profile

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/profile/view` | ✅ | Return the authenticated user |
| `PATCH` | `/profile/edit` | ✅ | Update allowed profile fields |
| `PATCH` | `/profile/password` | ✅ | Change password after validating current password |

### Connection Requests

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/request/send/:status/:toUserId` | ✅ | Send `interested` or `ignored` request |
| `POST` | `/request/review/:status/:requestId` | ✅ | Accept or reject an incoming request |

Valid send statuses:

```text
interested
ignored
```

Examples:

```text
POST /request/send/interested/:toUserId
POST /request/send/ignored/:toUserId
```

Valid review statuses:

```text
accepted
rejected
```

Examples:

```text
POST /request/review/accepted/:requestId
POST /request/review/rejected/:requestId
```

### User / Connection / Feed

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/user/requests/received` | ✅ | Fetch incoming `interested` requests |
| `GET` | `/user/connections` | ✅ | Fetch accepted connections |
| `GET` | `/feed` | ✅ | Fetch developers for the feed |

Feed query parameters:

```text
/feed?page=1&limit=10
```

Current feed behavior:

```text
page  → defaults to 1
limit → defaults to 10
limit → maximum 50
skip  → (page - 1) * limit
```

---

## 🛡️ Safe User Data

The user and connection APIs use the following safe-field projection when returning other developers:

```text
firstName
lastName
photoUrl
age
gender
about
skills
```

Sensitive fields such as the password are not included in these projections.

---

## 📰 Feed Logic

The feed first finds connection-request relationships involving the logged-in user.

Those users are collected and excluded from the feed.

The logged-in user is also excluded.

```text
Logged-in User
      │
      ├── Exclude self
      │
      ├── Find existing connection relationships
      │
      ├── Exclude related users
      │
      ▼
Remaining Developer Profiles
      │
      ▼
Pagination
      │
      ▼
Safe User Fields
      │
      ▼
Feed Response
```

---

## 🔄 Connection Request Flow

```text
Developer A
    │
    │ interested / ignored
    ▼
Developer B
    │
    │ receives "interested" request
    ▼
Requests Page
    │
    ├── Accept
    │
    └── Reject
```

When an incoming request is accepted, its status becomes:

```text
accepted
```

Accepted requests are then used by the connections API to determine connected developers.

---

## 📡 Frontend Integration

The React frontend communicates with this backend using Axios.

Frontend repository:

https://github.com/Madhan-011/devTinder-frontend

The frontend currently uses:

```text
http://localhost:7777
```

as its backend base URL and sends authenticated requests with credentials so the JWT cookie can be included.

---

## ⚙️ Getting Started

### Prerequisites

Install:

- Node.js
- npm
- Git
- MongoDB or MongoDB Atlas

### 1. Clone the repository

```bash
git clone https://github.com/Madhan-011/devTinder-backend.git
cd devTinder-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure MongoDB

The current database connection is configured in:

```text
src/config/database.js
```

The repository currently calls:

```js
mongoose.connect("...")
```

Replace the connection value with your own MongoDB connection string before running the server.

> Do not commit your real MongoDB credentials to GitHub.

### 4. Start the development server

```bash
npm run dev
```

### 5. Start normally

```bash
npm start
```

The server listens on:

```text
http://localhost:7777
```

---

## 🌐 CORS Configuration

The current Express configuration allows the frontend origin:

```text
http://localhost:5173
```

and enables credentials:

```js
cors({
  origin: "http://localhost:5173",
  credentials: true,
})
```

This is currently configured for local frontend/backend development.

---

## 🧪 API Testing

The backend APIs can be tested with Postman.

A typical flow is:

```text
1. Signup
2. Login
3. Profile View
4. Profile Edit
5. Password Change
6. Feed
7. Send Connection Request
8. Received Requests
9. Accept / Reject Request
10. Connections
11. Logout
```

For protected requests, the authentication cookie created during login must be sent with subsequent requests.

---

## 📜 Available Scripts

### Development

```bash
npm run dev
```

Runs:

```text
nodemon src/app.js
```

### Production / Normal Start

```bash
npm start
```

Runs:

```text
node src/app.js
```

---

## 🧩 Backend Concepts Used

This project currently demonstrates:

- Node.js
- Express.js
- Express Router
- Middleware
- REST API design
- MongoDB
- Mongoose schemas and models
- Mongoose validation
- Mongoose instance methods
- Mongoose middleware
- `ref`
- `populate()`
- ObjectId relationships
- Compound indexes
- JWT authentication
- Cookie-based authentication
- bcrypt password hashing
- Password comparison
- Request validation
- Protected routes
- Safe-field projections
- `$or`
- `$and`
- `$ne`
- `$nin`
- Pagination with `skip()` and `limit()`

---

## 🚧 Current Development Status

### Implemented

- Express server setup
- MongoDB/Mongoose connection
- User schema and validation
- Signup
- Login
- Logout
- JWT authentication
- Cookie-based authentication
- Authentication middleware
- Profile view
- Profile edit
- Password change
- Connection request creation
- Duplicate connection-request prevention
- Self-request prevention
- Request review
- Accepted connections
- Received requests
- Developer feed
- Feed pagination
- Mongoose `ref` and `populate()`
- Safe user-field selection
- Compound indexing

### Possible Future Improvements

These are not currently implemented:

- Centralized error-handling middleware
- Moving database credentials to environment variables
- Moving JWT secret to an environment variable
- Production cookie security configuration
- Automated API tests
- Backend deployment configuration
- Additional developer search/filtering
- More comprehensive API documentation

---

## 📄 API Reference

An additional API list is maintained in:

```text
apiList.md
```

---

## 👨‍💻 Author

**Madhan K**

- GitHub: https://github.com/Madhan-011
- LinkedIn: https://linkedin.com/in/madhan-dev

---

## 📄 License

This project is intended for learning and development purposes.
