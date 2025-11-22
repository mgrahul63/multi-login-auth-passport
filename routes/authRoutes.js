import { Router } from "express";
import passport from "passport";
import "../config/passport-config.js";
import "../config/passport-github.js";
import "../config/passport-google.js";
import "../config/passport-local.js";
import {
  loginUser,
  logoutUser,
  registerUser,
} from "../controllers/authController.js";
const router = Router();

router.get("/register", registerUser.get);
router.post("/register", registerUser.post);

// Local Auth login
router.get("/login", loginUser.get);
router.post(
  "/login",
  passport.authenticate("local", {
    successRedirect: "/dashboard",
    failureRedirect: "/login",
  })
);

// OAuth with Google
router.get(
  "/google",
  passport.authenticate("google", { scope: ["email", "profile"] })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    successRedirect: "/dashboard",
    failureRedirect: "/login",
  })
);

// OAuth with GitHub
router.get(
  "/github",
  passport.authenticate("github", { scope: ["user:email"] })
);

router.get(
  "/github/callback",
  passport.authenticate("github", {
    successRedirect: "/dashboard",
    failureRedirect: "/login",
  })
);

router.get("/logout", logoutUser);

export default router;
