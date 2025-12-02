import bcrypt from "bcrypt";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import User from "../models/users";
import { IUser } from "../types/user";
import catchAsync from "../utils/catchAsync";

const signToken = (id: Types.ObjectId) => {
  return jwt.sign({ id }, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
  });
};

const createSendToken = (user: IUser, statusCode: number, res: any) => {
  try {
    const token = signToken(user._id);

    return res.status(201).json({
      statusCode,
      message: "Success",
      data: { user, token },
    });
  } catch (error) {
    console.log(error);
  }
};

export const register = catchAsync(async (req: any, res: any) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Please provide all the fields of name, email, password",
    });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  createSendToken(newUser, 201, res);
});

export const login = catchAsync(async (req: any, res: any) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide all the fields of email, & password" });
  }

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).json({ message: "User does not exist" });
  }

  const id = user._id;

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(400).json({ message: "Invalid Credentials" });
  }

  const token = jwt.sign({ id }, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
  });

  return res.status(201).json({
    message: "Login successful",
    data: { user, token },
  });
});

export const deleteUser = catchAsync(async (req: any, res: any) => {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ message: "Please provide user id" });
  }

  const user = await User.findById(id);

  if (!user) {
    return res.status(400).json({ message: "User does not exist" });
  }

  await User.findByIdAndDelete(id);

  return res.status(201).json({
    message: "Successfully deleted the user",
  });
});

export const getUser = catchAsync(async (req: any, res: any) => {
  const { email } = req.query;

  if (!email) {
    return res.status(400).json({ message: "Please provide user email" });
  }

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).json({ message: "User does not exist" });
  }

  return res.status(201).json({
    message: "User fetched successfully",
    data: user,
  });
});

export const forgotPassword = catchAsync(async (req: any, res: any) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Please provide your email" });
  }

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).json({ message: "User does not exist" });
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetURL = `${req.protocol}://${req.get(
    "host"
  )}/users/resetPassword/${resetToken}`;

  try {
    res.status(200).json({
      status: "success",
      resetURL,
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    return res.status(500).json({
      message: "There was an error sending the email. Try again later!",
    });
  }
});

export const resetPassword = catchAsync(async (req: any, res: any) => {
  // 1. Get user based on token
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  console.log("🚀 ~ user:", user);

  // 2. If token not expired, means user is present and therefore set the new password.
  if (!user) {
    return res.status(400).json({ message: "Token is invalid or has expired" });
  }

  if (!req.body.password) {
    return res.status(400).json({ message: "Please provide a new password" });
  }

  user.password = req.body.password;
  user.passwordResetExpires = undefined;
  user.passwordResetToken = undefined;
  await user.save();

  // 4. Login user, send JWT
  createSendToken(user, 200, res);
});
