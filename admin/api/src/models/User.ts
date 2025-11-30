import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  name?: string;
  username?: string;
  email: string;
  password?: string;
  emailVerified: boolean;
  role: string;
  provider: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema<IUser> = new Schema(
  {
    name: { type: String },
    username: { type: String, lowercase: true, default: '' },
    email: {
      type: String,
      required: [true, "can't be blank"],
      lowercase: true,
      unique: true,
      index: true,
    },
    password: { type: String, select: false },
    emailVerified: { type: Boolean, default: false },
    role: { type: String, default: 'USER' },
    provider: { type: String, default: 'local' },
  },
  { timestamps: true }
);

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
