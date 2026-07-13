const Post = require('../models/Post');
exports.createPost = async (req, res) => {
  try {
    const { content, company, branch, year } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ success: false, message: 'Content required' });
    const post = await Post.create({ content: content.trim(), company: company || '', createdBy: req.user._id, creatorName: req.user.name, branch: branch || 'N/A', year: year || '2025', status: 'pending' });
    res.status(201).json({ success: true, post, message: 'Post submitted for review' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
exports.getFeed = async (req, res) => { try { res.json({ success: true, posts: await Post.find({ status: 'approved' }).sort({ createdAt: -1 }).populate('createdBy', 'name profilePicture') }); } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); } };
exports.getMyPosts = async (req, res) => { try { res.json({ success: true, posts: await Post.find({ createdBy: req.user._id }).sort({ createdAt: -1 }) }); } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); } };
exports.getPendingPosts = async (req, res) => { try { res.json({ success: true, posts: await Post.find({ status: 'pending' }).sort({ createdAt: -1 }).populate('createdBy', 'name email') }); } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); } };
exports.getApprovedPosts = async (req, res) => { try { res.json({ success: true, posts: await Post.find({ status: 'approved' }).sort({ createdAt: -1 }).populate('createdBy', 'name email') }); } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); } };
exports.getRejectedPosts = async (req, res) => { try { res.json({ success: true, posts: await Post.find({ status: 'rejected' }).sort({ createdAt: -1 }).populate('createdBy', 'name email') }); } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); } };
exports.getAllPosts = async (req, res) => { try { res.json({ success: true, posts: await Post.find().sort({ createdAt: -1 }).populate('createdBy', 'name email') }); } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); } };
exports.updatePostStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const post = await Post.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, post, message: `Post ${status}` });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Not found' });
    if (post.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Not authorized' });
    await Post.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
