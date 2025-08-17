import mongoose, { Schema, Document } from "mongoose";

export interface Message extends Document {
  content: string;
  timestamp: Date;
}

const MessageSchema: Schema<Message> = new Schema({
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now, required: true },
});

interface User extends Document {
  username: string;
  email: string;
  password: string;
  verifyCode: string;
  verifyCodeExpiry: Date;
  isVerified: boolean;
  isAcceptingMessages: boolean;
  messages: Message[];
  createdAt: Date;
}

const UserSchema: Schema<User> = new Schema({
  username: {
    type: String,
    required: [true, "Username is required."],
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    required: [true, "Email is required."],
    unique: true,
    match: /.+\@.+\..+/,
    trim: true,
  },
  password: { type: String, required: [true, "Password is required."] },
  messages: [MessageSchema],
  verifyCode: {
    type: String,
    required: [true, "Verification code is required."],
  },
  verifyCodeExpiry: {
    type: Date,
    required: [true, "Verification code expiry is required."],
  },
  isVerified: { type: Boolean, default: false },
  isAcceptingMessages: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

const UserModel =
  (mongoose.models.User as mongoose.Model<User>) ||
  mongoose.model<User>("User", UserSchema);


export default UserModel;