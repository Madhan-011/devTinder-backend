# DevTinder API Reference 🚀

Base URL (local development):

```text
http://localhost:7777
```

All routes are mounted at the root of the Express application. Protected endpoints require the JWT authentication cookie named `token`.

## 🔐 authRouter

| Method | Endpoint  | Authentication | Description                                            |
| ------ | --------- | -------------- | ------------------------------------------------------ |
| `POST` | `/signup` | No             | Register a new user and set the authentication cookie. |
| `POST` | `/login`  | No             | Log in and set the authentication cookie.              |
| `POST` | `/logout` | No             | Clear the authentication cookie.                       |

## 👤 profileRouter

| Method  | Endpoint            | Authentication | Description                                                |
| ------- | ------------------- | -------------- | ---------------------------------------------------------- |
| `GET`   | `/profile/view`     | Yes            | Get the authenticated user's profile.                      |
| `PATCH` | `/profile/edit`     | Yes            | Update allowed profile fields.                             |
| `PATCH` | `/profile/password` | Yes            | Change the password after validating the current password. |

## 🤝 connectionRequestRouter

### Send a connection request

| Method | Endpoint                          | Authentication | Description                                                |
| ------ | --------------------------------- | -------------- | ---------------------------------------------------------- |
| `POST` | `/request/send/:status/:toUserId` | Yes            | Send an `interested` or `ignored` request to another user. |

Valid `status` values for this route:

```text
interested
ignored
```

Examples:

```text
POST /request/send/interested/:toUserId
POST /request/send/ignored/:toUserId
```

### Review a received connection request

| Method | Endpoint                             | Authentication | Description                                        |
| ------ | ------------------------------------ | -------------- | -------------------------------------------------- |
| `POST` | `/request/review/:status/:requestId` | Yes            | Accept or reject an incoming `interested` request. |

Valid `status` values for this route:

```text
accepted
rejected
```

Examples:

```text
POST /request/review/accepted/:requestId
POST /request/review/rejected/:requestId
```

## 🔗 userRouter

| Method | Endpoint                  | Authentication | Description                                                |
| ------ | ------------------------- | -------------- | ---------------------------------------------------------- |
| `GET`  | `/user/connections`       | Yes            | Get the authenticated user's accepted connections.         |
| `GET`  | `/user/requests/received` | Yes            | Get incoming connection requests with `interested` status. |
| `GET`  | `/feed`                   | Yes            | Get other developers available in the feed.                |

### Feed query parameters

```text
/feed?page=1&limit=10
```

- `page` defaults to `1`.
- `limit` defaults to `10` and is capped at `50`.

## 💬 chatRouter

Chat is available only between users whose connection request has been accepted.

| Method | Endpoint                       | Authentication | Description                                         |
| ------ | ------------------------------ | -------------- | --------------------------------------------------- |
| `GET`  | `/chat/:targetUserId`          | Yes            | Fetch chat history with the selected connection.    |
| `POST` | `/chat/:targetUserId/messages` | Yes            | Save and send a message to the selected connection. |

### Fetch chat history

Optional query parameter:

```text
/chat/:targetUserId?limit=30
```

The `limit` defaults to `30` and is restricted to a maximum of `50` messages.

### Send a message

Request body:

```json
{
  "text": "Hey! Good to connect with you."
}
```

Messages are saved in MongoDB before real-time delivery is attempted. If the recipient is offline, the saved message can be retrieved when they next load the conversation.

## ⚡ Socket.IO Events

The backend uses Socket.IO for real-time chat delivery.

| Event             | Direction                                       | Description                                                                                  |
| ----------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `connection`      | Client → Server (Socket.IO lifecycle)           | Establishes an authenticated socket connection using the `token` cookie.                     |
| `messageReceived` | Server → Client                                 | Delivers a newly saved message to the recipient's private user room when they are connected. |
| `disconnect`      | Client/transport → Server (Socket.IO lifecycle) | Handles socket disconnection.                                                                |

The server authenticates socket connections with the JWT cookie and automatically joins each authenticated user to their private room (`user:<userId>`). Message sending itself is performed through `POST /chat/:targetUserId/messages`; the server then emits `messageReceived` to the recipient.

## 🔖 Connection Request Status Values

The connection request model supports these statuses:

| Status       | Meaning                                         | Where it is used                         |
| ------------ | ----------------------------------------------- | ---------------------------------------- |
| `ignored`    | The sender has ignored the suggested developer. | Send request route                       |
| `interested` | The sender has sent a connection request.       | Send route and received-requests API     |
| `accepted`   | The recipient accepted the connection request.  | Review route and connections/chat access |
| `rejected`   | The recipient rejected the connection request.  | Review route                             |

## 🔒 Authentication Notes

- Signup and login set an HTTP-only cookie named `token`.
- Protected HTTP routes use the `userAuth` middleware.
- Socket.IO connections are also authenticated using the JWT in the request cookie.
- Chat history and message sending are restricted to accepted connections.
- A user cannot open a chat with themselves.

## ⚠️ Online Presence Note

The current User schema includes a `lastSeen` field, but the current Socket.IO implementation does not yet update it or broadcast online/offline presence events. The `messageReceived` event is implemented for chat delivery; it is not an online-status event.
