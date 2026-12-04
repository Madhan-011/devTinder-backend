const express = require("express");
const mongoose = require("mongoose");

const { userAuth } = require("../middlewares/auth");
const { Chat } = require("../models/chat");
const ConnectionRequestModel = require("../models/connctionRequest");
const User = require("../models/user");

const chatRouter = express.Router();

// Check that both users are accepted connections.
const isAcceptedConnection = async (userId, targetUserId) => {
  const connection = await ConnectionRequestModel.findOne({
    status: "accepted",
    $or: [
      { fromUserId: userId, toUserId: targetUserId },
      { fromUserId: targetUserId, toUserId: userId },
    ],
  });

  return Boolean(connection);
};

// GET conversation history
chatRouter.get("/chat/:targetUserId", userAuth, async (req, res) => {
  try {
    const { targetUserId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    if (userId.toString() === targetUserId) {
      return res.status(400).json({ message: "You cannot chat with yourself" });
    }

    const allowed = await isAcceptedConnection(userId, targetUserId);

    if (!allowed) {
      return res.status(403).json({
        message: "You can only chat with accepted connections",
      });
    }

    const targetUser = await User.findById(targetUserId).select(
      "firstName lastName photoUrl",
    );

    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const requestedLimit = parseInt(req.query.limit, 10);
    const limit = Number.isInteger(requestedLimit)
      ? Math.min(Math.max(requestedLimit, 1), 50)
      : 30;

    const chat = await Chat.findOne({
      participants: { $all: [userId, targetUserId], $size: 2 },
    })
      .select({
        messages: { $slice: -limit },
      })
      .populate({
        path: "messages.senderId",
        select: "firstName lastName photoUrl",
      })
      .lean();

    return res.status(200).json({
      targetUser,
      messages: chat?.messages || [],
    });
  } catch (err) {
    console.error("Fetch chat error:", err);

    return res.status(500).json({
      message: "Unable to fetch conversation",
    });
  }
});

// SEND message
chatRouter.post("/chat/:targetUserId/messages", userAuth, async (req, res) => {
  try {
    const { targetUserId } = req.params;
    const userId = req.user._id;

    const text = req.body.text?.trim();

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    if (userId.toString() === targetUserId) {
      return res.status(400).json({
        message: "You cannot send a message to yourself",
      });
    }

    if (!text) {
      return res.status(400).json({
        message: "Message cannot be empty",
      });
    }

    if (text.length > 5000) {
      return res.status(400).json({
        message: "Message cannot exceed 5000 characters",
      });
    }

    const allowed = await isAcceptedConnection(userId, targetUserId);

    if (!allowed) {
      return res.status(403).json({
        message: "You can only message accepted connections",
      });
    }

    let chat = await Chat.findOne({
      participants: { $all: [userId, targetUserId], $size: 2 },
    });

    if (!chat) {
      chat = new Chat({
        participants: [userId, targetUserId],
        messages: [],
      });
    }

    // Save the message before trying real-time delivery.
    chat.messages.push({
      senderId: userId,
      text,
    });

    await chat.save();

    const savedMessage = chat.messages[chat.messages.length - 1];

    const messagePayload = {
      _id: savedMessage._id,
      senderId: {
        _id: userId,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        photoUrl: req.user.photoUrl,
      },
      text: savedMessage.text,
      createdAt: savedMessage.createdAt,
    };

    // Notify the recipient if they currently have an active socket.
    // If they are offline, MongoDB still has the saved message.
    const io = req.app.get("io");

    if (io) {
      io.to(`user:${targetUserId}`).emit("messageReceived", messagePayload);
    }

    return res.status(201).json({
      message: messagePayload,
    });
  } catch (err) {
    console.error("Send message error:", err);

    return res.status(500).json({
      message: "Unable to send message",
    });
  }
});

module.exports = chatRouter;
