import mongoose from "mongoose";

const otpSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true }, // one active OTP per phone
  codeHash: { type: String, required: true },            // never store the plain OTP
  attempts: { type: Number, default: 0 },                // wrong tries so far
  sentAt: { type: Date, default: Date.now },             // used for resend cooldown
  expiresAt: { type: Date, required: true, index: { expires: 0 } }, // MongoDB TTL: auto-delete
});

export default mongoose.model("Otp", otpSchema);
