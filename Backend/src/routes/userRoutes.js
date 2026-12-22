const express = require("express");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

// Profile Setup
router.post("/profile", auth, async (req, res) => {
  const { name, profilePic, profilePicPrivacy } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user.id,
    {
      name,
      profilePic: profilePic || "",
      profilePicPrivacy: profilePicPrivacy || "everyone",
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
      profilePic: user.profilePicPrivacy === "everyone" ? user.profilePic : "",
    },
  });
});

module.exports = router;