import express from "express";
import User from "../models/User.js";
import auth from "../middleware/authMiddleware.js";

const router = express.Router();

// Profile Setup
router.post("/profile", auth, async (req, res) => {
  const { name, avatar, profilePhoto } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user.id,
    {
      name,
      avatar: avatar || "",
      "privacy.profilePhoto": profilePhoto || "everyone",
      isProfileComplete: true,
    },
    { new: true }
  );
  res.json({ user });
});

// Search Contact + Privacy
router.get("/search", auth, async (req, res) => {
  const q = (req.query.q || "").trim().toLowerCase();
  const user = await User.findOne({
    _id: { $ne: req.user.id },
    $or: [{ phone: q }, { username: q }],
  });

  if (!user) {
    return res.status(404).json({ available: false, message: "User not found" });
  }

  res.json({
    available: true,
    message: "This user is available",
    user: {
      _id: user._id,
      name: user.name || user.username || user.phone,
      phone: user.phone,
      username: user.username,
      profilePic: user.privacy?.profilePhoto === "everyone" ? user.avatar || "" : "",
    },
  });
});

export default router;