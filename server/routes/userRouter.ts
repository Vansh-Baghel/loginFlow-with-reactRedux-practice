import { Router } from "express";
import { deleteUser, forgotPassword, getUser, login, register, resetPassword } from "../controllers/authController";
import tokenVerification from "../middleware/tokenVerification";

const router = Router();

router.post("/register", register)
router.post("/login", login)
router.get("/getUser", getUser)
router.delete("/delete", tokenVerification, deleteUser)
router.post("/forgot-password", forgotPassword)
router.patch('/resetPassword/:token', resetPassword);

export default router;