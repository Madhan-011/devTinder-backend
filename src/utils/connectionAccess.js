const mongoose = require("mongoose");
const ConnectionRequestModel = require("../models/connctionRequest");

const isAcceptedConnection = async (userId, targetUserId) => {
  try {
    if (
      !mongoose.isValidObjectId(userId) ||
      !mongoose.isValidObjectId(targetUserId)
    ) {
      return false;
    }

    if (userId.toString() === targetUserId.toString()) {
      return false;
    }

    const connection = await ConnectionRequestModel.exists({
      status: "accepted",
      $or: [
        {
          fromUserId: userId,
          toUserId: targetUserId,
        },
        {
          fromUserId: targetUserId,
          toUserId: userId,
        },
      ],
    });

    return Boolean(connection);
  } catch (err) {
    console.error("Accepted connection check failed:", err);
    throw err;
  }
};

const getAcceptedConnectionIds = async (userId) => {
  try {
    const connections = await ConnectionRequestModel.find({
      status: "accepted",
      $or: [{ fromUserId: userId }, { toUserId: userId }],
    }).select("fromUserId toUserId");

    const connectionIds = connections.map((connection) => {
      if (connection.fromUserId.toString() === userId.toString()) {
        return connection.toUserId.toString();
      }

      return connection.fromUserId.toString();
    });

    return connectionIds;
  } catch (err) {
    console.error("Fetching accepted connection IDs failed:", err);
    throw err;
  }
};

module.exports = {
  isAcceptedConnection,
  getAcceptedConnectionIds,
};
