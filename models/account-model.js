import mongoose, { Schema } from "mongoose";
import { authProvider } from "../actions/oauthProvider.js";

const accountSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "users", required: true }, // link to users
    provider: { type: String, required: true, enum: [...authProvider] },
    providerAccountId: { type: String, required: true }, // unique ID from provider
    accessToken: { type: String, default: null },
    refreshToken: { type: String, default: null },
    token_type: { type: String, default: null },
    type: { type: String, default: null },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const AccountModel =
  mongoose.models.accounts || mongoose.model("accounts", accountSchema);
export default AccountModel;
