const User = require('../models/User');
const Profile = require('../models/Profile');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

exports.signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'All fields required' });
    if (await User.findOne({ email })) return res.status(400).json({ success: false, message: 'Email already registered' });
    const salt = await bcrypt.genSalt(10);
    const user = await User.create({ name, email, password: await bcrypt.hash(password, salt), role: role || 'student' });
    if (user.role === 'student') await Profile.create({ user: user._id, skills: [], projects: [], resumeFile: '', linkedinLink: '', githubLink: '', portfolioLink: '', cgpa: '', branch: '', passYear: '', rollNumber: '' });
    res.status(201).json({ success: true, token: generateToken(user._id), user: { _id: user._id, name: user.name, email: user.email, role: user.role, profilePicture: user.profilePicture } });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    res.json({ success: true, token: generateToken(user._id), user: { _id: user._id, name: user.name, email: user.email, role: user.role, profilePicture: user.profilePicture } });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};

exports.getMe = async (req, res) => {
  try { res.json({ success: true, user: await User.findById(req.user._id).select('-password') }); }
  catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};

exports.uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const user = await User.findById(req.user._id);
    if (user.profilePicture) { const old = path.join(__dirname, '..', user.profilePicture); if (fs.existsSync(old)) fs.unlinkSync(old); }
    user.profilePicture =req.file.path;
    await user.save();
    res.json({ success: true, profilePicture: user.profilePicture, message: 'Profile picture updated' });
  } catch (error) { res.status(500).json({ success: false, message: 'Upload failed' }); }
};

exports.deleteProfilePicture = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.profilePicture) { const fp = path.join(__dirname, '..', user.profilePicture); if (fs.existsSync(fp)) fs.unlinkSync(fp); user.profilePicture = ''; await user.save(); }
    res.json({ success: true, message: 'Profile picture deleted' });
  } catch (error) { res.status(500).json({ success: false, message: 'Delete failed' }); }
};
