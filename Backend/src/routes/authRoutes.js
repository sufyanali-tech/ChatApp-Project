const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Otp = require("../models/Otp");
const EmailOtp = require("../models/EmailOtp");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "super_secret_chatapp_key_2026";

// Phone OTP
router.post("/send-otp", async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ message: "Phone required" });
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  await Otp.deleteMany({ phone });
  await Otp.create({ phone, code });
  console.log(`📱 PHONE OTP for ${phone}: ${code}`);
  res.json({ message: "OTP sent successfully", devOtp: code });
});

router.post("/verify-otp", async (req, res) => {
  const { phone, otp } = req.body;
  const record = await Otp.findOne({ phone, code: otp });
  if (!record || record.expiresAt < Date.now()) {
    return res.status(400).json({ message: "Invalid or expired OTP" });
  }
  let user = await User.findOne({ phone });
  if (!user) user = await User.create({ phone });
  await Otp.deleteMany({ phone });
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "30d" });
  res.json({ token, user });
});

// Username + Email OTP
router.post("/send-email-otp", async (req, res) => {
  const { username, email } = req.body;
  if (!username || !email) {
    return res.status(400).json({ message: "Username and email required" });
  }
  const existing = await User.findOne({ username: username.toLowerCase() });
  if (existing && existing.email !== email.toLowerCase()) {
    return res.status(400).json({ message: "Username already taken" });
  }
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  await EmailOtp.deleteMany({ email: email.toLowerCase() });
  await EmailOtp.create({
    email: email.toLowerCase(),
    username: username.toLowerCase(),
    code,
  });
  console.log(`📧 EMAIL OTP for ${email} (${username}): ${code}`);
  res.json({ message: "Email OTP sent", devOtp: code });
});

router.post("/verify-email-otp", async (req, res) => {
  const { email, otp } = req.body;
  const record = await EmailOtp.findOne({
    email: email.toLowerCase(),
    code: otp,
  });
  if (!record || record.expiresAt < Date.now()) {
    return res.status(400).json({ message: "Invalid or expired OTP" });
  }
  let user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    user = await User.create({
      email: email.toLowerCase(),
      username: record.username,
    });
  }
  await EmailOtp.deleteMany({ email: email.toLowerCase() });
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "30d" });
  res.json({ token, user });
});

module.exports = router;
