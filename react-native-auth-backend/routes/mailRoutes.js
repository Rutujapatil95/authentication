const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const sendMail = require("../utils/mailer");

// Multer storage with original filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

router.post("/send-email", upload.array("attachments", 10), async (req, res) => {
  const { to, subject, message } = req.body;

  if (!to || !message)
    return res.status(400).json({ success: false, msg: "Missing fields" });

  const attachments = req.files?.map((file) => ({
    filename: file.originalname,
    path: file.path,
    contentType: file.mimetype,
  }));

  try {
    await sendMail({
      to,
      subject: subject || "Message from App",
      text: message,
      html: `<p>${message}</p>`,
      attachments,
    });

    // Delete uploaded files asynchronously
    if (attachments) {
      attachments.forEach((file) => {
        fs.unlink(file.path, (err) => {
          if (err) console.error("Failed to delete file:", file.path, err);
        });
      });
    }

    res.json({ success: true, msg: "Email sent successfully!" });
  } catch (err) {
    console.error("Send error:", err);
    res.status(500).json({ success: false, msg: "Failed to send email", error: err.message });
  }
});

module.exports = router;
