const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const { JWT_SECRET, CLIENT_URL } = require("../config/env");
const prisma = require("../config/prisma");

let io = null;

const roomName = (groupId) => `group:${groupId}`;

const initSocket = (httpServer) => {
  io = new Server(httpServer, { cors: { origin: CLIENT_URL } });

  io.use((socket, next) => {
    try {
      const payload = jwt.verify(socket.handshake.auth?.token, JWT_SECRET);
      socket.data.userId = Number(payload.sub);
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("group:join", async (rawGroupId) => {
      const groupId = Number(rawGroupId);
      if (!Number.isInteger(groupId) || groupId <= 0) return;

      try {
        const member = await prisma.groupMember.findUnique({
          where: { groupId_userId: { groupId, userId: socket.data.userId } },
        });
        if (member) socket.join(roomName(groupId));
      } catch (error) {
        console.error("Socket join failed:", error.message);
      }
    });

    socket.on("group:leave", (groupId) => {
      socket.leave(roomName(Number(groupId)));
    });
  });

  return io;
};

/** payload: { actorId, message } */
const emitToGroup = (groupId, payload) => {
  if (io)
    io.to(roomName(groupId)).emit("group:updated", { groupId, ...payload });
};

module.exports = { initSocket, emitToGroup };
