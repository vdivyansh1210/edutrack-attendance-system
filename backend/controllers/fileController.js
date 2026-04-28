const File = require('../models/File');
const fs = require('fs');
const path = require('path');

// @desc    Upload a file
// @route   POST /api/files/upload
// @access  Private (Teacher/Admin)
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    const newFile = await File.create({
      name: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      size: `${(req.file.size / 1024 / 1024).toFixed(2)} MB`,
      type: req.file.mimetype,
      uploadedBy: req.user._id,
    });

    res.status(201).json(newFile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all files
// @route   GET /api/files
// @access  Private
const getFiles = async (req, res) => {
  try {
    const files = await File.find().populate('uploadedBy', 'name email').sort({ createdAt: -1 });
    res.json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a file
// @route   DELETE /api/files/:id
// @access  Private (Teacher/Admin)
const deleteFile = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Optional: check user authorization (allow only the one who uploaded or admin)
    // if (file.uploadedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    //   return res.status(401).json({ message: 'Not authorized' });
    // }

    // Remove file from filesystem
    const filePath = path.join(__dirname, '..', file.url);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await file.deleteOne();
    res.json({ message: 'File removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { uploadFile, getFiles, deleteFile };
