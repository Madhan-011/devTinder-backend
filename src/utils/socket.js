const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const getTokenFromCookie = (cookieHeader) => {
  if (!cookieHeader) return null;

  const tokenCookie = cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("token="));

  if (!tokenCookie) return null;

  return decodeURIComponent(tokenCookie.substring("token=".length));
};

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    },
  });

  // Authenticate every socket connection.
  io.use(async (socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie;
      const token = getTokenFromCookie(cookieHeader);

      if (!token) {
        return next(new Error("Unauthorized"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded._id).select("_id");

      if (!user) {
        return next(new Error("Unauthorized"));
      }

      socket.userId = user._id.toString();

      next();
    } catch (err) {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    // Each authenticated user joins only their own private room.
    socket.join(`user:${socket.userId}`);

    console.log("User connected to chat:", socket.userId);

    socket.on("disconnect", () => {
      console.log("User disconnected from chat:", socket.userId);
    });
  });

  return io;
};

module.exports = initializeSocket;
