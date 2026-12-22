const express = require("express");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/chats", auth, async (req, res) => {
  const { recipientId } = req.body;
  let conv = await Conversation.findOne({
    participants: { $all: [req.user.id, recipientId] },
  });
  if (!conv) {
    conv = await Conversation.create({
      participants: [req.user.id, recipientId],
    });
  }
  res.json({ conversation: conv });
});

router.get("/chats", auth, async (req, res) => {
  const convs = await Conversation.find({ participants: req.user.id })
    .populate("participants", "name phone username profilePic profilePicPrivacy online")
    .sort({ lastMessageAt: -1 });

  const formatted = convs.map((c) => {
    const other = c.participants.find((p) => p._id.toString() !== req.user.id);
    return {
      _id: c._id,
      lastMessage: c.lastMessage,
      lastMessageAt: c.lastMessageAt,
      otherUser: other
        ? {
            _id: other._id,
            name: other.name || other.username || other.phone,
            profilePic: other.profilePicPrivacy === "everyone" ? other.profilePic : "",
            online: other.online,
          }
        : null,
    };
  });
  res.json({ chats: formatted });
});

router.get("/messages/:conversationId", auth, async (req, res) => {
  const messages = await Message.find({
    conversationId: req.params.conversationId,
  }).sort({ createdAt: 1 });
  res.json({ messages });
});

module.exports = router;