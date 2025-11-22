import bcrypt from "bcryptjs";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import UserModel from "../models/user-model.js";
import objectIdConvertById from "../utils/objectIdConvertById.js";

// Local Strategy
passport.use(
  new LocalStrategy(
    { usernameField: "email", passwordField: "password" },
    async (email, password, done) => {
      try {
        console.log(email, password);
        const user = await UserModel.findOne({ email: email });
        if (!user) return done(null, false, { message: "User does not exist" });

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
          return done(null, false, { message: "Invalid password" });
        }
        const { password: _, ...cleanUser } = user;
        const userObject = objectIdConvertById(cleanUser);
        return done(null, userObject);
      } catch (error) {
        return done(error, false);
      }
    }
  )
);
