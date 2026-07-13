const multer = require('multer');
const path = require('path');
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    if (file.fieldname === "resume") {
      return {
        folder: "bbit-placement/resumes",
        resource_type: "raw",
        format: "pdf",
      };
    }

    if (file.fieldname === "companyLogo") {
      return {
        folder: "bbit-placement/company-logos",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
      };
    }

    return {
      folder: "bbit-placement/profile-pictures",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
    };
  },
});

const fileFilter = (req, file, cb) => {
  if (
    (file.fieldname === "profilePicture" ||
      file.fieldname === "companyLogo") &&
    /jpeg|jpg|png|gif|webp/.test(
      path.extname(file.originalname).toLowerCase()
    )
  )
    cb(null, true);
  else if (
    file.fieldname === "resume" &&
    file.mimetype === "application/pdf"
  )
    cb(null, true);
  else cb(new Error("Invalid file type"), false);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });
const handleUpload = (mw) => (req, res, next) => mw(req, res, (err) => {
  if (err) return res.status(400).json({ success: false, message: err.message });
  next();
});
module.exports = {
  uploadProfilePicture: handleUpload(upload.single('profilePicture')),
  uploadResume: handleUpload(upload.single('resume')),
  uploadCompanyLogo: handleUpload(upload.single('companyLogo')),
  handleUpload
};
