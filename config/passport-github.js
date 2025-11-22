import "dotenv/config";
import passport from "passport";
import { Strategy as GitHubStrategy } from "passport-github2";
import { api } from "../actions/apiName.js";
import AccountModel from "../models/account-model.js";
import UserModel from "../models/user-model.js";
import { accountCreate } from "../utils/accountCreate.js";
import objectIdConvertById from "../utils/objectIdConvertById.js";
import { userCreate } from "../utils/userCreate.js";

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: `${process.env.LOCAL}/auth/github/callback`,
    },

    async (accessToken, refreshToken, profile, cb) => {
      try {
        // STEP 1: Resolve email
        let email = null;
        let emailVerified = false;

        if (profile.emails && profile.emails.length) {
          email = profile.emails[0].value;
          emailVerified = profile.emails[0].verified || false;
        } else {
          // Fetch from API
          const res = await fetch(`${api.github}/user/emails`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });

          const emails = await res.json();
          const primaryEmail = emails.find((e) => e.primary && e.verified);

          if (!primaryEmail) {
            return cb(new Error("GitHub email not available"), null);
          }

          email = primaryEmail.email;
          emailVerified = primaryEmail.verified || false;
        }

        // 1️⃣ Check if user already exists
        let user = await UserModel.findOne({ email });

        // 2️⃣ If not, create a new user
        if (!user) {
          const userData = {
            name: profile.displayName || profile.username,
            email,
            password: null,
            emailVerified: emailVerified,
            avatar: profile.photos?.[0]?.value || null,
          };

          user = await userCreate(userData);
        }

        // 3️⃣ Check if account for this provider exists
        let account = await AccountModel.findOne({
          userId: user._id,
          provider: "github",
          providerAccountId: profile.id,
        });

        // 4️⃣ If not, create new account record
        if (!account) {
          const newAccount = {
            userId: user._id,
            provider: "github",
            providerAccountId: profile.id,
            accessToken,
            refreshToken,
            token_type: "Bearer",
            type: "user" || "oauth",
            expiresAt: null,
          };

          await accountCreate(newAccount);
        }

        // 5️⃣ Pass the user object to Passport
        const { password: _, ...cleanUser } = user;
        const userObject = objectIdConvertById(cleanUser);

        return cb(null, userObject);
      } catch (error) {
        return cb(error, null);
      }
    }
  )
);

/*
// GitHub
const profile = {
  id: "..........",
  nodeId: "--------",
  displayName: "MG Rahul",
  username: "mgrahul63",
  profileUrl: "https://github.com/mgrahul63",
  photos: [{ value: "https://avatars.githubusercontent.com/u/..........?v=4" }],
  provider: "github",
  _json: {
    login: "mgrahul63",
    id: ..........,
    node_id: "--------",
    avatar_url: "https://avatars.githubusercontent.com/u/..........?v=4",
    gravatar_id: "",
    
    user_view_type: "public",
     
  },
};

 
*/

/*
user er info:
link: https://api.github.com/user
Headers
    key: Authorization
    value: Bearer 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  //ata hocce accesstoken

user er Repos:
link: https://api.github.com/user/repos
Headers 
    key: Authorization
    value: Bearer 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  //ata hocce accesstoken

*/
