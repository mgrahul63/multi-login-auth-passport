import "dotenv/config";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth2";
import AccountModel from "../models/account-model.js";
import UserModel from "../models/user-model.js";
import { accountCreate } from "../utils/accountCreate.js";
import objectIdConvertById from "../utils/objectIdConvertById.js";
import { userCreate } from "../utils/userCreate.js";
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.LOCAL}/auth/google/callback`,
      passReqToCallback: true,
    },
    async (req, accessToken, refreshToken, profile, done) => {
      try {
        // Safety check
        if (!profile.email) {
          return done(new Error("Google did not provide an email"), null);
        }

        // 1️⃣ Check if user already exists
        let user = await UserModel.findOne({ email: profile.email });

        // 2️⃣ If not, create a new user
        if (!user) {
          const userData = {
            name: profile.displayName || profile.username,
            email: profile.email,
            password: null, // OAuth login has no local password
            emailVerified: profile.email_verified || false,
            avatar: profile.picture || profile.photos?.[0]?.value || null,
          };
          user = await userCreate(userData);
        }

        // 3️⃣ Check if account for this provider exists
        let account = await AccountModel.findOne({
          userId: user._id,
          provider: "google",
          providerAccountId: profile.id,
        });

        // 4️⃣ If not, create new account record
        if (!account && user) {
          const newAccount = {
            userId: user._id,
            provider: "google",
            providerAccountId: profile.id,
            accessToken,
            refreshToken,
            token_type: "Bearer",
            type: profile.emails[0]?.type || "oauth",
            expiresAt: null, // You can calculate expiry if Google gives it
          };
          await accountCreate(newAccount);
        }

        // 5️⃣ Pass the user object to Passport
        const { password: _, ...cleanUser } = user;
        const userObject = objectIdConvertById(cleanUser); 
        return done(null, userObject);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

/*
// Google
const profile = {
  provider: "google",
  sub: "....",
  id: "....",
  displayName: "MG Rahul",
  name: { givenName: "MG", familyName: "Rahul" },
  given_name: "MG",
  family_name: "Rahul",
  email_verified: true,
  verified: true,
  email: "mgrahul639@gmail.com",
  emails: [{ value: "mgrahul639@gmail.com", type: "account" }],
  photos: [
    {
      value:
        "-----------------------------------------",
      type: "default",
    },
  ],
  picture:
    "-----------------------------------------",
  _raw:
    "{\n" +
    '  "sub": "............................",\n' +
    '  "name": "MG Rahul",\n' +
    '  "given_name": "MG",\n' +
    '  "family_name": "Rahul",\n' +
    '  "picture": "-------------------------",\n' +
    '  "email": "mgrahul639@gmail.com",\n' +
    '  "email_verified": true\n' +
    "}",

  _json: {
    sub: "......",
    name: "MG Rahul",
    given_name: "MG",
    family_name: "Rahul",
    picture:
      "-----------------------------------------",
    email: "mgrahul639@gmail.com",
    email_verified: true,
  },
};

*/
