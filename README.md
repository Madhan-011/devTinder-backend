# DevTinder Backend 🚀

The backend API for **DevTinder**, a developer networking platform that helps developers discover other developers, send connection requests, build a developer network, and chat with accepted connections.

> **DevTinder is for developer networking and collaboration — like Tinder for developers, not dating.**

This repository contains the Node.js, Express.js, MongoDB, Mongoose, and Socket.IO backend for the DevTinder MERN application.

## 🔗 Repositories

- **Backend:** https://github.com/Madhan-011/devTinder-backend
- **Frontend:** https://github.com/Madhan-011/devTinder-frontend
- **Live application:** https://dev-tinder.shop/login

---

## ✨ Features

### 🔐 Authentication

- User signup, login, and logout
- Password hashing with `bcrypt`
- Password comparison during login
- JWT generation using `jsonwebtoken`
- JWT stored in an HTTP-only cookie named `token`
- Cookie-based authentication middleware for protected REST APIs
- Authenticated user attached to `req.user`
- Socket.IO connections authenticated using the JWT cookie

### 👤 Profile Management

- View the authenticated user's profile
- Edit profile fields after validating the allowed field names
- Change password after verifying the current password
- Profile routes protected by `userAuth` middleware

The profile-edit validator currently allows these fields:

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

### 🤝 Connection Requests

Developers can:

- Send an `interested` request
- Send an `ignored` request
- Accept an incoming `interested` request
- Reject an incoming `interested` request
- Prevent duplicate requests in either direction
- Prevent a user from sending a request to themselves

Connection request statuses:

```text
ignored
interested
accepted
rejected
```

### 🔗 Accepted Connections

- Fetch accepted developer connections
- Populate sender and receiver references with Mongoose
- Return selected developer profile fields
- Allow chat only between accepted connections

### 📰 Developer Feed

The feed API:

- Requires authentication
- Excludes the logged-in user
- Excludes users who already have a connection-request relationship with the logged-in user
- Supports `page` and `limit` query parameters
- Defaults to 10 records per page
- Caps the page size at 50
- Returns selected profile fields

### 💬 Real-Time Chat

- One-to-one chat between accepted developer connections
- Fetch conversation history from MongoDB
- Send text messages through an authenticated REST API
- Save each message in MongoDB before attempting real-time delivery
- Deliver new messages to an online recipient through Socket.IO
- Keep messages saved when the recipient is offline, so they can fetch them on their next visit
- Reject messages to yourself
- Reject empty messages and messages longer than 5,000 characters
- Restrict conversation history and message sending to accepted connections

### 🔌 Socket.IO

- Socket.IO server is attached to the same HTTP server as Express
- Socket connections are authenticated using the `token` cookie
- Each authenticated user joins a private room named `user:<userId>`
- New messages are sent to the recipient's private room using `messageReceived`
- Socket.IO CORS uses the configured frontend origin and credentials

---

## 🛠️ Tech Stack

- Node.js
- Express.js 5
- MongoDB
- Mongoose
- Socket.IO 4
- JavaScript (CommonJS)
- JSON Web Token (`jsonwebtoken`)
- `bcrypt`
- `cookie-parser`
- `cors`
- `dotenv`
- `validator`
- Nodemon for development

---

## 📦 Dependencies

The backend's `package.json` currently includes these runtime dependencies:

```text
bcrypt
cookie-parser
cors
dotenv
express
jsonwebtoken
mongoose
socket.io
validator
```

Development uses:

```text
nodemon
```

Install the exact dependency versions recorded in `package-lock.json` with:

```bash
npm install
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
│   │   ├── connctionRequest.js
│   │   └── chat.js
│   │
│   ├── routers/
│   │   ├── auth.js
│   │   ├── profile.js
│   │   ├── request.js
│   │   ├── user.js
│   │   └── chat.js
│   │
│   ├── utils/
│   │   ├── validation.js
│   │   └── socket.js
│   │
│   └── app.js
│
├── apiList.md
├── package.json
├── package-lock.json
└── README.md
```

> The connection-request model is currently named `connctionRequest.js` in the repository. The spelling is retained in this structure to match the actual import paths.

---

## 🧭 Application Architecture

```text
                  React Frontend
                 /             \
            Axios               Socket.IO Client
              |                       |
              v                       v
        Express REST API          Socket.IO Server
              |                       |
       Authentication              JWT Cookie
         Middleware                Authentication
              |                       |
       Route Handlers             Private User Room
              |                       |
              v                       v
        Mongoose Models <------ Message Delivery
              |
              v
            MongoDB
```

Express and Socket.IO share one Node.js HTTP server. The server starts listening after the MongoDB connection succeeds.

---

## 🔐 Authentication Flow

### REST API authentication

```text
Signup / Login
      ↓
Validate Input and Credentials
      ↓
Hash / Compare Password with bcrypt
      ↓
Generate JWT
      ↓
Set HTTP-only "token" Cookie
      ↓
Authenticated API Request
      ↓
userAuth Middleware
      ↓
Read Token from req.cookies.token
      ↓
Verify JWT
      ↓
Find User by ID
      ↓
Attach User to req.user
      ↓
Protected Route Handler
```

The authentication middleware reads the JWT from:

```js
req.cookies.token;
```

When the cookie is missing, the middleware responds with `401` and `Please Login!`. Errors caught by the middleware's general error handler currently return `400`.

### Socket.IO authentication

```text
Frontend Socket.IO Connection
          ↓
Browser Sends Cookie
          ↓
Socket.IO Middleware Reads token Cookie
          ↓
Verify JWT
          ↓
Find User in MongoDB
          ↓
Set socket.userId
          ↓
Join user:<userId> Private Room
```

A socket connection without a valid JWT cookie is rejected as unauthorized. The server does not accept a user ID supplied by the client as the authenticated identity; it derives the ID from the verified token.

---

## 🍪 Cookie Configuration

The authentication routes set a cookie named `token` with these current options:

| Option         | Current behavior                   |
| -------------- | ---------------------------------- |
| `httpOnly`     | `true`                             |
| `secure`       | Enabled when `NODE_ENV=production` |
| `sameSite`     | `lax`                              |
| `path`         | `/`                                |
| Cookie max age | 8 hours                            |

The JWT itself is generated with a seven-day expiry. The browser cookie's configured lifetime is eight hours.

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

### Login and Password Change

```text
Entered Current Password
      ↓
bcrypt.compare()
      ↓
Stored Password Hash
      ↓
Valid / Invalid
```

The password-change endpoint verifies the current password and hashes the new password before saving it.

---

## 🗄️ Database Design

### User Model

| Field       | Type             | Purpose / Validation                                                            |
| ----------- | ---------------- | ------------------------------------------------------------------------------- |
| `firstName` | String           | Required, trimmed, 4–50 characters                                              |
| `lastName`  | String           | Trimmed, maximum 50 characters                                                  |
| `email`     | String           | Required, unique, lowercase, valid email                                        |
| `password`  | String           | Required, strong-password validation                                            |
| `age`       | Number           | 18–100                                                                          |
| `gender`    | String           | `male`, `female`, or `others`                                                   |
| `photoUrl`  | String           | URL validation, default profile image URL                                       |
| `about`     | String           | Default text, maximum 1,000 characters                                          |
| `skills`    | Array of strings | Maximum 10 skills                                                               |
| `lastSeen`  | Date             | Defaults to `null`; live presence updates are not currently wired to this field |
| `createdAt` | Date             | Added by Mongoose timestamps                                                    |
| `updatedAt` | Date             | Added by Mongoose timestamps                                                    |

The `User` model defines instance methods for:

- Generating a JWT with `getJWT()`
- Comparing a supplied password with the stored password hash using `validatePassword()`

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

The `fromUserId` and `toUserId` fields reference the `User` model. The schema has a compound index:

```js
{ fromUserId: 1, toUserId: 1 }
```

A Mongoose `pre("save")` hook prevents a user from creating a connection request to their own account.

### Chat Model

A chat document stores two participants and an array of messages:

```text
Chat
│
├── participants: [User, User]
└── messages
    ├── senderId → User
    ├── text
    ├── createdAt
    └── updatedAt
```

Each embedded message has its own timestamps. The chat API finds the conversation by matching both participant IDs.

---

## 🔗 REST API Endpoints

All endpoints are mounted at the root of the Express application. Protected endpoints require the authentication cookie.

### Authentication

| Method | Endpoint  | Auth | Description                                 |
| ------ | --------- | ---- | ------------------------------------------- |
| `POST` | `/signup` | ❌   | Create a user and set the JWT cookie        |
| `POST` | `/login`  | ❌   | Validate credentials and set the JWT cookie |
| `POST` | `/logout` | ❌   | Clear the authentication cookie             |

### Profile

| Method  | Endpoint            | Auth | Description                                         |
| ------- | ------------------- | ---- | --------------------------------------------------- |
| `GET`   | `/profile/view`     | ✅   | Fetch the authenticated user's profile              |
| `PATCH` | `/profile/edit`     | ✅   | Update allowed profile fields                       |
| `PATCH` | `/profile/password` | ✅   | Change password after checking the current password |

### Connection Requests

| Method | Endpoint                             | Auth | Description                               |
| ------ | ------------------------------------ | ---- | ----------------------------------------- |
| `POST` | `/request/send/:status/:toUserId`    | ✅   | Send an `interested` or `ignored` request |
| `POST` | `/request/review/:status/:requestId` | ✅   | Accept or reject an incoming request      |

Valid send statuses:

```text
interested
ignored
```

Examples:

```http
POST /request/send/interested/:toUserId
POST /request/send/ignored/:toUserId
```

Valid review statuses:

```text
accepted
rejected
```

Examples:

```http
POST /request/review/accepted/:requestId
POST /request/review/rejected/:requestId
```

### Users, Connections, and Feed

| Method | Endpoint                  | Auth | Description                          |
| ------ | ------------------------- | ---- | ------------------------------------ |
| `GET`  | `/user/requests/received` | ✅   | Fetch incoming `interested` requests |
| `GET`  | `/user/connections`       | ✅   | Fetch accepted connections           |
| `GET`  | `/feed`                   | ✅   | Fetch developers for the feed        |

Feed example:

```http
GET /feed?page=1&limit=10
```

Current pagination behavior:

```text
page  → defaults to 1
limit → defaults to 10
limit → maximum 50
skip  → (page - 1) * limit
```

### Chat

| Method | Endpoint                       | Auth | Description                                            |
| ------ | ------------------------------ | ---- | ------------------------------------------------------ |
| `GET`  | `/chat/:targetUserId`          | ✅   | Fetch conversation history with an accepted connection |
| `POST` | `/chat/:targetUserId/messages` | ✅   | Save and send a message to an accepted connection      |

#### Fetch conversation history

Example:

```http
GET /chat/USER_ID?limit=30
```

- `limit` defaults to 30.
- The requested limit is constrained to a minimum of 1 and a maximum of 50.
- The target user must exist.
- The logged-in user cannot open a chat with themselves.
- Both users must have an accepted connection request.
- The most recent messages are returned, with sender profile data populated.

The response contains the target user's basic profile and the returned messages:

```json
{
  "targetUser": {
    "_id": "...",
    "firstName": "...",
    "lastName": "...",
    "photoUrl": "..."
  },
  "messages": []
}
```

#### Send a message

Example:

```http
POST /chat/USER_ID/messages
Content-Type: application/json

{
  "text": "Hey! Nice to connect with you."
}
```

Current validation and behavior:

- Message text is trimmed.
- Empty messages are rejected.
- Messages longer than 5,000 characters are rejected.
- The target user ID must be valid.
- Users cannot send messages to themselves.
- The target must be an accepted connection.
- The message is saved to MongoDB before the server attempts Socket.IO delivery.
- The API responds with the saved message payload.

---

## 🔌 Socket.IO Message Delivery

### Connection

The frontend connects to the Socket.IO server using the same origin configured for the Express API and sends the browser's authentication cookie. The backend verifies this cookie during the Socket.IO handshake.

After authentication, the server joins the socket to a private room:

```text
user:<authenticatedUserId>
```

### Current server-to-client event

| Event             | Direction                    | Payload / purpose                                              |
| ----------------- | ---------------------------- | -------------------------------------------------------------- |
| `messageReceived` | Backend → recipient frontend | Delivers a newly saved message to the recipient's private room |

The backend emits the event after saving the message:

```js
io.to(`user:${targetUserId}`).emit("messageReceived", messagePayload);
```

The message payload contains:

```text
_id
senderId (_id, firstName, lastName, photoUrl)
text
createdAt
```

The sender receives the saved message in the REST response. The recipient receives it through `messageReceived` when connected. If the recipient is offline, the message remains stored in MongoDB and can be retrieved through `GET /chat/:targetUserId` later.

> Socket.IO is currently used for authenticated message delivery. Typing indicators, read receipts, message-delivered/read states, and message deletion are not implemented in the current backend.

---

## 🟢 Online Status and Last Seen

The `User` schema currently contains a `lastSeen` date field with a default value of `null`. However, the current Socket.IO implementation only authenticates sockets, joins each socket to the user's private room, and logs connection/disconnection events.

The current backend does **not** yet:

- Track whether a user is online
- Update `lastSeen` when the user's final socket disconnects
- Broadcast online/offline status changes to accepted connections
- Provide a presence API or presence Socket.IO event

Therefore, a persisted and live WhatsApp-style online indicator / last-seen feature should not be considered implemented in this repository version yet.

---

## 🛡️ Safe User Data

The feed and connection APIs use this selected profile projection when returning other developers:

```text
firstName
lastName
photoUrl
age
gender
about
skills
```

Signup and login responses remove the password field from their returned user object. Individual route responses should be reviewed separately; do not assume every user response uses the same projection.

---

## 🌐 Environment Variables

The backend reads configuration from environment variables using `dotenv`.

Create a `.env` file in the project root:

```env
PORT=7777
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_long_random_jwt_secret
```

| Variable      | Purpose                                                     | Current fallback / behavior                                |
| ------------- | ----------------------------------------------------------- | ---------------------------------------------------------- |
| `PORT`        | HTTP server port                                            | Defaults to `7777`                                         |
| `NODE_ENV`    | Controls production cookie security                         | `secure` cookie flag is enabled when value is `production` |
| `CLIENT_URL`  | Allowed frontend origin for Express CORS and Socket.IO CORS | Defaults to `http://localhost:5173`                        |
| `MONGODB_URL` | MongoDB connection string                                   | Required for database connection                           |
| `JWT_SECRET`  | Signs and verifies JWTs                                     | Required for authentication                                |

Keep `.env` out of Git. Never commit MongoDB credentials or the JWT secret.

---

## ⚙️ Getting Started

### Prerequisites

Install:

- Node.js
- npm
- Git
- MongoDB or a MongoDB Atlas account

### 1. Clone the repository

```bash
git clone https://github.com/Madhan-011/devTinder-backend.git
cd devTinder-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create the `.env` file in the backend root using the variables described above. Set `MONGODB_URL` to your MongoDB connection string and use a secure, private `JWT_SECRET` value.

### 4. Start the development server

```bash
npm run dev
```

This runs:

```bash
nodemon src/app.js
```

### 5. Start the server normally

```bash
npm start
```

This runs:

```bash
node src/app.js
```

The backend defaults to:

```text
http://localhost:7777
```

The server starts listening after the MongoDB connection succeeds.

---

## 🌐 CORS Configuration

The Express API and Socket.IO server both use `CLIENT_URL` as the allowed frontend origin and enable credentials.

Local development default:

```text
http://localhost:5173
```

For deployment, set `CLIENT_URL` to the exact frontend origin. The frontend must also send credentials so the browser includes the authentication cookie.

---

## 🧪 API and Chat Testing

The REST APIs can be tested with Postman. For protected requests, keep the authentication cookie created during signup or login.

Suggested REST API test flow:

```text
1. Signup or Login
2. Profile View
3. Profile Edit
4. Password Change
5. Feed
6. Send Connection Request
7. Fetch Received Requests
8. Accept / Reject Request
9. Fetch Connections
10. Fetch Chat History with an Accepted Connection
11. Send a Chat Message
12. Logout
```

To test real-time chat, sign in as two different accepted users in separate browser sessions. Keep the recipient's chat open, send a message from the other session, and verify that the recipient receives the `messageReceived` event. Then test with the recipient offline: send a message and fetch the conversation history after signing back in to verify that the message was persisted.

---

## 📜 Available Scripts

| Command       | Description                     |
| ------------- | ------------------------------- |
| `npm run dev` | Starts the backend with Nodemon |
| `npm start`   | Starts the backend with Node.js |

---

## 🧩 Backend Concepts Used

This project demonstrates:

- Node.js and Express.js
- REST API design and Express Router
- Middleware and protected routes
- MongoDB and Mongoose schemas/models
- Mongoose validation and instance methods
- Mongoose document middleware
- ObjectId references and `populate()`
- Compound indexes
- JWT authentication
- HTTP-only cookie authentication
- bcrypt password hashing and comparison
- Request validation
- Safe field projections
- MongoDB query operators such as `$or`, `$and`, `$ne`, and `$nin`
- Pagination with `skip()` and `limit()`
- HTTP server integration with Socket.IO
- Socket.IO handshake authentication
- Private Socket.IO rooms
- Real-time delivery of persisted chat messages

---

## 🚧 Current Development Status

### Implemented

- Express server and MongoDB connection
- User schema and validation
- Signup, login, and logout
- JWT and cookie-based authentication
- Protected REST APIs
- Profile view and edit
- Password change
- Connection request creation and review
- Duplicate request and self-request prevention
- Accepted connections and received requests
- Developer feed with pagination
- Mongoose references, population, and selected user fields
- One-to-one chat between accepted connections
- MongoDB chat/message persistence
- Authenticated Socket.IO connections
- Private per-user Socket.IO rooms
- Real-time `messageReceived` delivery
- Offline message persistence and later history retrieval

### Not yet implemented

- Live online/offline presence tracking
- Automatic `lastSeen` updates and presence broadcasts
- Typing indicators
- Read receipts and message delivery/read states
- Message edit/delete functionality
- Automated backend tests
- Centralized error-handling middleware
- Further API documentation and validation improvements

---

## 📄 API Reference

A concise API list is maintained in:

```text
apiList.md
```

This README documents the current chat routes as well as the existing authentication, profile, connection, and feed APIs.

---

## 👨‍💻 Author

**Madhan K**

- GitHub: https://github.com/Madhan-011
- LinkedIn: https://linkedin.com/in/madhan-dev

---

## 📄 License

This project is intended for learning and development purposes.
