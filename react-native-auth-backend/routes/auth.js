const express = require("express");
const multer = require("multer");
const nodemailer = require("nodemailer");
const path = require("path");

const router = express.Router();

// Multer setup (for file upload)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // Gmail ID
    pass: process.env.EMAIL_PASS, // App password
  },
});

// Send Email API
router.post("/send-email", upload.single("file"), async (req, res) => {
  try {
    const { to, subject, text } = req.body;

    let mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
      attachments: [],
    };

    if (req.file) {
      mailOptions.attachments.push({
        filename: req.file.originalname,
        path: req.file.path,
      });
    }

    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: "Email sent with video 🎥" });
  } catch (error) {
    console.error("Send error:", error);
    res.status(500).json({ success: false, message: "Failed to send email" });
  }
});

module.exports = router;
