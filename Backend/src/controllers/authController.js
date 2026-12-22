import jwt from "jsonwebtoken";

import crypto from "crypto";
import Otp from "../models/Otp.js";
import User from "../models/User.js";

const sendOtp = async (req, res) => {

  const phone = req.body.phoneNumber;
  if (!phone) return res.status(400).json({ message: "Phone number required" });

  // 1. Random 6-digit OTP
  const otp = crypto.randomInt(100000, 1000000).toString();

  // 2. Hash banao (DB mein asli OTP nahi rakhte)
  const codeHash = crypto.createHash("sha256").update(otp).digest("hex");

  // 3. MongoDB mein save (phone ka record hai to update, nahi to naya)
  await Otp.findOneAndUpdate(
    { phone },
    { codeHash, attempts: 0, sentAt: new Date(), expiresAt: new Date(Date.now() + 5 * 60 * 1000) },
    { upsert: true }


  );


  console.log(`📱 OTP for ${phone}: ${otp}`);

  res.json({ message: "OTP sent successfully" });

}

const verifyOtp = async (req, res) => {

  const phone = req.body.phoneNumber;
  const otp = String(req.body.otp || "");

  // 1. Record mila? Expire to nahi?
  const record = await Otp.findOne({ phone });
  if (!record || record.expiresAt < new Date()) {
    return res.status(400).json({ message: "OTP expired, request a new one" });
  }

  // 2. Bohat galat tries?
  if (record.attempts >= 5) {
    await record.deleteOne();
    return res.status(429).json({ message: "Too many attempts" });
  }

  // 3. OTP ka hash match karo
  const hash = crypto.createHash("sha256").update(otp).digest("hex");
  if (hash !== record.codeHash) {
    await Otp.updateOne({ phone }, { $inc: { attempts: 1 } });
    return res.status(400).json({ message: "Wrong OTP" });
  }

  // 4. Sahi hai: OTP delete (sirf ek baar use hota hai)
  await record.deleteOne();

  // 5. Login ya Signup
  let user = await User.findOne({ phone });
  const isNewUser = !user;
  if (!user) user = await User.create({ phone });

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "30d" });


  res.json({
    message: "Verified",
    isNewUser,
    token,
    user: { id: user._id, phone: user.phone },
  });

};

const getMe = (req, res) => {
  res.json({ user: { id: req.user._id, phone: req.user.phone } });
};

export { sendOtp, verifyOtp, getMe };