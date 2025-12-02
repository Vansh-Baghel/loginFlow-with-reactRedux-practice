import catchAsync from "../utils/catchAsync";
import jwt, { JwtPayload } from "jsonwebtoken";
import User from "../models/users";

const tokenVerification = catchAsync(async (req: any, res: any, next: any) => {
  let token;

  // 1. Get the token and check if its there or not
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res
      .status(401)
      .json({ message: "You are not logged in! Please log in to get access." });
  }

  // 2. Verify the token
  const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET as string
  ) as JwtPayload & { id: string };

  // 3. Check if user exist or not
  const freshUser = await User.findById(decoded.id);
  if (!freshUser) {
    return res
      .status(401)
      .json({
        message: "The user belonging to this token does no longer exist.",
      });
  }

  // Here it is saving the req.user data, otherwise in all the methods after this, req.user will be undefined.
  req.user = freshUser;
  next();
});

export default tokenVerification;
