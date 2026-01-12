const File = require('../models/File');
const User = require('../models/User');

exports.getAllFilesAdmin = async (req, res) => {
    try {
        // Populates the owner field with the user's name and email
        const files = await File.find()
            .populate('owner', 'name email')
            .sort({ createdAt: -1 });
        res.json(files);
    } catch (err) {
        res.status(500).json({ error: "Admin Controller Error: " + err.message });
    }
};

exports.getStats = async (req, res) => {
    try {
        const fileCount = await File.countDocuments();
        const userCount = await User.countDocuments();
        res.json({ totalFiles: fileCount, totalUsers: userCount });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};