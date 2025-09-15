import { Router } from "express";
import {
    registerUser,
    loginUser,
    logoutUser,
    getMe,
    protectedPing,
} from "../controllers/auth.controller.js";
import { isAuthenticated } from "../middlewares/auth.js";
import passport from "passport";
import dotenv from "dotenv";
dotenv.config();

const router = Router();

// Local Auth Routes
router
    .post("/register", registerUser)
    .post("/login", loginUser)
    .post("/logout", isAuthenticated, logoutUser)
    .get("/me", getMe)
    .get("/protected", isAuthenticated, protectedPing);

// Google OAuth Routes
router.get(
    "/google",
    passport.authenticate("google", {
        scope: ["profile", "email"],
    })
);

router.get(
    "/google/callback",
    passport.authenticate("google", {
        failureRedirect: `${process.env.CORS_ORIGIN}/`,
        successRedirect: `${process.env.CORS_ORIGIN}/`,
    })
);

export default router;