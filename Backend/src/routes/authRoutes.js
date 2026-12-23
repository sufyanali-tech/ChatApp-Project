import express from "express";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Otp from "../models/Otp.js";
import EmailOtp from "../models/EmailOtp.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "super_secret_chatapp_key_2026";
const hashOtp = (code) => crypto.createHash("sha256").update(code).digest("hex");

// 1. Send Phone OTP
router.post("/send-otp", async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ message: "Phone required" });

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await Otp.findOneAndUpdate(
    { phone },
    { codeHash: hashOtp(code), attempts: 0, sentAt: new Date(), expiresAt },
    { upsert: true, new: true }
  );

  console.log(`📱 PHONE OTP for ${phone}: ${code}`);
  res.json({ message: "OTP sent successfully", devOtp: code });
});

// 2. Verify Phone OTP
router.post("/verify-otp", async (req, res) => {
  const { phone, otp } = req.body;
  const record = await Otp.findOne({ phone });
  if (!record || record.expiresAt < new Date()) {
    return res.status(400).json({ message: "OTP expired or not found" });
  }
  if (record.attempts >= 5) {
    return res.status(429).json({ message: "Too many wrong attempts" });
  }
  if (record.codeHash !== hashOtp(otp)) {
    record.attempts += 1;
    await record.save();
    return res.status(400).json({ message: "Invalid OTP" });
  }

  let user = await User.findOne({ phone });
  if (!user) user = await User.create({ phone });
  user.lastLoginAt = new Date();
  await user.save();
  await Otp.deleteOne({ phone });

  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "30d" });
  res.json({ token, user });
});

// 3. Send Username + Email OTP
router.post("/send-email-otp", async (req, res) => {
  const { username, email } = req.body;
  if (!username || !email) {
    return res.status(400).json({ message: "Username and email required" });
  }

  const cleanUser = username.trim().toLowerCase();
  const cleanEmail = email.trim().toLowerCase();

  const existing = await User.findOne({ username: cleanUser });
  if (existing && existing.email !== cleanEmail) {
    return res.status(400).json({ message: "Username already taken" });
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await EmailOtp.findOneAndUpdate(
    { email: cleanEmail },
    { username: cleanUser, codeHash: hashOtp(code), attempts: 0, sentAt: new Date(), expiresAt },
    { upsert: true, new: true }
  );

  console.log(`📧 EMAIL OTP for ${cleanEmail} (${cleanUser}): ${code}`);
  res.json({ message: "Email OTP sent", devOtp: code });
});

// 4. Verify Username + Email OTP
router.post("/verify-email-otp", async (req, res) => {
  const { email, otp } = req.body;
  const cleanEmail = email.trim().toLowerCase();
  const record = await EmailOtp.findOne({ email: cleanEmail });

  if (!record || record.expiresAt < new Date()) {
    return res.status(400).json({ message: "OTP expired or not found" });
  }
  if (record.attempts >= 5) {
    return res.status(429).json({ message: "Too many wrong attempts" });
  }
  if (record.codeHash !== hashOtp(otp)) {
    record.attempts += 1;
    await record.save();
    return res.status(400).json({ message: "Invalid OTP" });
  }

  let user = await User.findOne({ email: cleanEmail });
  if (!user) {
    user = await User.create({
      email: cleanEmail,
      username: record.username,
      isEmailVerified: true,
    });
  }
  user.lastLoginAt = new Date();
  await user.save();
  await EmailOtp.deleteOne({ email: cleanEmail });

  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "30d" });
  res.json({ token, user });
});

export default router;