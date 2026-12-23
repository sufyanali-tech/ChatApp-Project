import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

const onlineUsers = new Map(); // userId -> socketId

export default function socketHandler(io) {
  io.on("connection", (socket) => {
    socket.on("register_user", async (userId) => {
      onlineUsers.set(userId, socket.id);
      io.emit("online_users", Array.from(onlineUsers.keys()));
    });

    // QR Code Device Linking (Web <-> Mobile)
    socket.on("join_qr_room", (sessionId) => socket.join(sessionId));
    socket.on("authorize_qr", ({ sessionId, token, user }) => {
      io.to(sessionId).emit("qr_authenticated", { token, user });
    });

    // Real-time Messaging
    socket.on("send_message", async ({ conversationId, senderId, receiverId, text }) => {
      const msg = await Message.create({ conversationId, senderId, text });
      await Conversation.findByIdAndUpdate(conversationId, {
        lastMessage: text,
        lastMessageAt: new Date(),
      });
      socket.emit("receive_message", msg);
      const receiverSocket = onlineUsers.get(receiverId);
      if (receiverSocket) {
        io.to(receiverSocket).emit("receive_message", msg);
      }
    });

    // Voice & Video Call Signaling
    socket.on("call_user", ({ to, from, name, callType }) => {
      const target = onlineUsers.get(to);
      if (target) io.to(target).emit("incoming_call", { from, name, callType });
    });

    socket.on("answer_call", ({ to }) => {
      const target = onlineUsers.get(to);
      if (target) io.to(target).emit("call_accepted");
    });

    socket.on("end_call", ({ to }) => {
      const target = onlineUsers.get(to);
      if (target) io.to(target).emit("call_ended");
    });

    socket.on("disconnect", async () => {
      for (const [uid, sid] of onlineUsers.entries()) {
        if (sid === socket.id) {
          onlineUsers.delete(uid);
          await User.findByIdAndUpdate(uid, { lastSeen: new Date() });
          break;
        }
      }
      io.emit("online_users", Array.from(onlineUsers.keys()));
    });
  });
}