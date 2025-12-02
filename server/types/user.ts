import { Types } from "mongoose";

export type IUser = {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  active: boolean;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  createPasswordResetToken: () => string;
};
