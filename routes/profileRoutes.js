import express from "express";
import multer from "multer";
import { PassThrough } from "stream"; // <-- import instead of require
import cloudinary from "../config/cloudinary.js";
import { checkAuthenticated } from "../middleware/authMiddleware.js";
import UserModel from "../models/user-model.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() }); // store file in memory

router.post(
  "/upload-avatar",
  checkAuthenticated,
  upload.single("avatar"),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).send("No file uploaded");

      // Upload file buffer to Cloudinary
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: "avatars", public_id: req.user.id, overwrite: true },
        async (error, result) => {
          if (error) return res.status(500).send("Upload failed");

          // Save Cloudinary URL in user document
          await UserModel.findByIdAndUpdate(req.user.id, {
            avatar: result.secure_url,
          });

          res.status(200).json({ avatar: result.secure_url });
        }
      );

      // Convert multer buffer to stream
      const bufferStream = new PassThrough();
      bufferStream.end(req.file.buffer);
      bufferStream.pipe(uploadStream);
    } catch (err) {
      console.error(err);
      res.status(500).send("Server error");
    }
  }
);

export default router;
