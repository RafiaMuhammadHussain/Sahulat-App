const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    cb(null, Date.now() + "-" + safeName);
  },
});

function fileFilter(req, file, cb) {
  const allowed = ["application/pdf", "image/jpeg", "image/png"];
  if (allowed.indexOf(file.mimetype) === -1) {
    return cb(new Error("Only PDF, JPG or PNG files are allowed"));
  }
  cb(null, true);
}

module.exports = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
