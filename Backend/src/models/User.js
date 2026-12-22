import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // ---- Identity (phone is the primary identity, like WhatsApp) ----
    // phone: { type: String, required: true, unique: true },
    phone: { type: String, unique: true, sparse: true }, // +923001234567

    // ---- Your extra identity: username + Gmail (set in profile setup) ----
    username: {
      type: String,
      unique: true,
      sparse: true, // many users may have no username yet
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
      match: /^[a-z0-9_]+$/,
    },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    isEmailVerified: { type: Boolean, default: false },

    // ---- Profile ----
    name: { type: String, trim: true, maxlength: 50 },
    about: { type: String, trim: true, maxlength: 140, default: "Hey there! I am using ChatApp" },
    avatar: { type: String }, // URL/path of profile photo
    isProfileComplete: { type: Boolean, default: false },

    // ---- Presence (online itself lives in server memory, only lastSeen is saved) ----
    lastSeen: { type: Date },

    // ---- Privacy ----
    privacy: {
      lastSeen: { type: String, enum: ["everyone", "contacts", "nobody"], default: "everyone" },
      profilePhoto: { type: String, enum: ["everyone", "contacts", "nobody"], default: "everyone" },
    },

    // ---- Block list ----
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    // ---- Optional two-step PIN (later). Store only a hash. ----
    twoStepPinHash: { type: String, select: false },

    // ---- Account state ----
    isBanned: { type: Boolean, default: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
