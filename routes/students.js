const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, uploadResume, deleteResume, getAllStudents, getStudentById } = require('../controllers/studentController');
const {
  uploadProfilePicture,
} = require("../middleware/upload");

const {
  uploadProfilePicture: uploadProfilePictureController,
} = require("../controllers/studentController");

const { protect, adminOnly, studentOnly } = require('../middleware/auth');
const { uploadResume: uploadResumeMiddleware } = require('../middleware/upload');
router.get('/profile', protect, studentOnly, getProfile);
router.put('/profile', protect, studentOnly, updateProfile);
router.post('/resume', protect, studentOnly, uploadResumeMiddleware, uploadResume);
router.delete('/resume', protect, studentOnly, deleteResume);
router.get('/', protect, adminOnly, getAllStudents);
router.get('/:id', protect, adminOnly, getStudentById);
router.post(
  "/profile-picture",
  protect,
  uploadProfilePicture,
  uploadProfilePictureController
);
module.exports = router;
