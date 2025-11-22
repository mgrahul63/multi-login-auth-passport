import passport from "passport";
import UserModel from "../models/user-model.js";
import objectIdConvertById from "../utils/objectIdConvertById.js";

// Serialize only user.id
//create session id whenever user login it creates user id inside session
// serialize শুধুমাত্র লগইনের সময় একবার চলে
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize for ALL strategies
//find session info using session id
//deserialize প্রতিবার রিকোয়েস্টের সময় চলে, যতক্ষণ ইউজার লগইন অবস্থায় থাকে।
passport.deserializeUser(async (id, done) => {
  try {
    const user = await UserModel.findById(id).select("-password");
    const userObject = objectIdConvertById(user);
    done(null, userObject);
  } catch (err) {
    done(err, null);
  }
});
