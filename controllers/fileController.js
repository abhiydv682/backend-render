const File = require('../models/File');
const cloudinary = require('cloudinary').v2;

// Check that this name is 'uploadFile'
exports.uploadFile = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ msg: "No file provided" });

        const newFile = new File({
            name: req.file.originalname,
            url: req.file.path,
            public_id: req.file.filename,
            owner: req.user.id
        });

        await newFile.save();
        res.status(201).json(newFile);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getUserFiles = async (req, res) => {
    try {
        const files = await File.find({ owner: req.user.id }).sort({ createdAt: -1 });
        res.json(files);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteFile = async (req, res) => {
    try {
        const file = await File.findById(req.params.id);
        if (!file) return res.status(404).json({ msg: "File not found" });

        if (file.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ msg: "Unauthorized" });
        }

        await cloudinary.uploader.destroy(file.public_id);
        await File.findByIdAndDelete(req.params.id);
        res.json({ msg: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};