import bcrypt from "bcryptjs";
import UserModel from "../models/user-model.js";

export const registerUser = {
  get: (req, res) => res.render("register"),
  post: async (req, res) => {
    try {
      const { name, email, password } = req.body; 

      const exists = await UserModel.findOne({ email });
      if (exists) return res.status(400).send("User already exists");

      const hashed = await bcrypt.hash(password, 10);

      await new UserModel({
        name,
        email,
        password: hashed,
      }).save();

      res.redirect("/auth/login");
    } catch (err) {
      res.status(500).send(err.message);
    }
  },
};

export const loginUser = {
  get: (req, res) => res.render("login"),
};

export const logoutUser = async (req, res, next) => {
  try {
    // Passport logout - req.logout() → removes req.user
    await new Promise((resolve, reject) => {
      req.logout((err) => (err ? reject(err) : resolve()));
    });

    // Destroy session - req.session.destroy() → removes session data from store(MongoDB)
    await new Promise((resolve, reject) => {
      req.session.destroy((err) => (err ? reject(err) : resolve()));
    });

    // Clear cookie - res.clearCookie() → removes cookie from browser
    res.clearCookie("connect.sid");

    // Redirect to home
    res.redirect("/");
  } catch (err) {
    next(err);
  }
};
