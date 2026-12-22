import mongoose from "mongoose";

// One document = one logged-in device/session of a user.
// WhatsApp equivalent: "Linked devices" list + the primary phone.
const deviceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },

    deviceId: { type: String, required: true }, // random UUID generated and kept by the client
    platform: { type: String, enum: ["android", "ios", "web", "desktop"], required: true },
    deviceName: { type: String, trim: true }, // e.g. "Chrome on Windows"

    // The phone that owns the number. Web/desktop are linked devices (isPrimary: false)
    isPrimary: { type: Boolean, default: false },

    // Session security: store only the HASH of the refresh token
    refreshTokenHash: { type: String, select: false },
    expiresAt: { type: Date, required: true, index: { expires: 0 } }, // TTL: session dies automatically

    // Push notifications (mobile app phase)
    pushToken: { type: String },

    // Encryption keys (E2EE phase): public keys only, never private keys
    publicKeys: { type: mongoose.Schema.Types.Mixed },

    // Info shown in "Linked devices" and used for security alerts
    ip: { type: String },     
    userAgent: { type: String },
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// A user can't have the same device twice
deviceSchema.index({ user: 1, deviceId: 1 }, { unique: true });

// Only ONE primary device per user (WhatsApp rule: new phone replaces the old one)
deviceSchema.index({ user: 1 }, { unique: true, partialFilterExpression: { isPrimary: true } });

export default mongoose.model("Device", deviceSchema);
