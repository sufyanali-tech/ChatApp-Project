import mongoose from "mongoose";

// OTP sent to Gmail during profile setup (your extra verification)
const emailOtpSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  username: { type: String, lowercase: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true }, // the email being verified
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  sentAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

export default mongoose.model("EmailOtp", emailOtpSchema);
