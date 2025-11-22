import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, default: null }, // null if OAuth only
    emailVerified: { type: Boolean, default: false },
    avatar: { type: String, default: null }, // profile image URL
    authProvider: { type: String, default: "local" },  
  },
  { timestamps: true }
);

const UserModel = mongoose.models.users || mongoose.model("users", userSchema);
export default UserModel;
