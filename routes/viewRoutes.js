import { Router } from "express";
import { checkAuthenticated } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", (req, res) => res.render("index"));
router.get("/dashboard", checkAuthenticated, (req, res) => { 
  res.render("dashboard", { user: req.user });
});
router.get("/profile", checkAuthenticated, (req, res) =>
  res.render("profile", { user: req.user })
);

export default router;
