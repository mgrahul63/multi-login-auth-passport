import MongoStore from "connect-mongo";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import session from "express-session";
import passport from "passport";
import { connectDB } from "./config/databaseConnect.js";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import viewRoutes from "./routes/viewRoutes.js";
dotenv.config();

const app = express();
export default app;

await connectDB();

// middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors());
app.set("view engine", "ejs");
app.set("trust proxy", 1);

// session
app.use(
  session({
    secret: "keyboard cat",
    resave: false,
    saveUninitialized: false, //not save empty session in database
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      collectionName: "sessions",
      ttl: 1000 * 60 * 2, // after 2 minutes session will be removed from db(database cleanup) if not active
    }),
    cookie: {
      maxAge: 1000 * 60 * 2, // expires set for valid session cookie in browser - 2 minutes for testing
      secure: false, //set true when using https
      httpOnly: true,
    },
    rolling: true, // reset maxAge on every response(extend session expiration time when user is active)
  })
);

app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use("/", viewRoutes);
app.use("/auth", authRoutes);
app.use("/profile", profileRoutes);
