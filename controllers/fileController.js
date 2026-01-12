const File = require('../models/File');
const User = require('../models/User');
const AccessRequest = require('../models/AccessRequest');

exports.uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        const newFile = new File({
            name: req.file.originalname,
            url: req.file.path, // Cloudinary secure_url
            fileType: req.file.mimetype,
            owner: req.user._id
        });


        await newFile.save();

        await User.findByIdAndUpdate(req.user._id, {
            $push: { file: newFile._id }
        });

        res.status(201).json(newFile);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


exports.getMyFiles = async (req, res) => {
    try {
        const files = await File.find({ owner: req.user._id }).sort({ createdAt: -1 });
        res.json(files);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getSharedWithMe = async (req, res) => {
    try {
        const shared = await AccessRequest.find({ receiver: req.user._id })
            .populate('file') // This contains the URL and Name
            .populate('owner', 'name email');
        res.json(shared);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getFilesIShared = async (req, res) => {
    try {
        const sharedByMe = await AccessRequest.find({ owner: req.user._id })
            .populate('file')
            .populate('receiver', 'name email');
        res.json(sharedByMe);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.revokeShare = async (req, res) => {
    try {
        const { accessId } = req.params;
        const access = await AccessRequest.findById(accessId);

        if (!access) return res.status(404).json({ error: "Access record not found" });
        if (access.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: "Only the owner can revoke access" });
        }

        // Remove file ID from receiver's receivedFile array
        await User.findByIdAndUpdate(access.receiver, { $pull: { receivedFile: access.file } });

        await AccessRequest.findByIdAndDelete(accessId);
        res.json({ message: "Access revoked successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


exports.getSharedFiles = async (req, res) => {
    try {
        // Find all access requests where I am the receiver
        const sharedData = await AccessRequest.find({ receiver: req.user._id })
            .populate('file')
            .populate('owner', 'name email');

        res.json(sharedData);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.shareFile = async (req, res) => {
    try {
        const { fileId, receiverEmail, canView, canEdit, canDelete } = req.body;

        // Find the person to share with
        const receiver = await User.findOne({ email: receiverEmail });
        if (!receiver) return res.status(404).json({ error: "User not found with this email" });

        if (receiver._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ error: "You cannot share a file with yourself" });
        }

        // Create or Update permissions (if already shared, update it)
        const access = await AccessRequest.findOneAndUpdate(
            { file: fileId, receiver: receiver._id },
            {
                owner: req.user._id,
                canView: true, // Always true if shared
                canEdit,
                canDelete
            },
            { upsert: true, new: true }
        );

        // Update User models for easy tracking
        await User.findByIdAndUpdate(req.user._id, { $addToSet: { sharedFile: fileId } });
        await User.findByIdAndUpdate(receiver._id, { $addToSet: { receivedFile: fileId } });

        res.status(200).json({ message: "File shared successfully", access });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteFile = async (req, res) => {
    try {
        const fileId = req.params.id;
        const file = await File.findById(fileId);
        if (!file) return res.status(404).json({ error: "File not found" });

        const access = await AccessRequest.findOne({ file: fileId, receiver: req.user._id });
        const isOwner = file.owner.toString() === req.user._id.toString();
        const isAdmin = req.user.role === 'admin';
        const hasDeletePermission = access && access.canDelete;

        if (isOwner || isAdmin || hasDeletePermission) {
            // 1. Delete the File record
            await File.findByIdAndDelete(fileId);

            // 2. Delete ALL AccessRequests associated with this file
            await AccessRequest.deleteMany({ file: fileId });

            // 3. Remove file ID from ALL User arrays (file, sharedFile, receivedFile)
            await User.updateMany(
                {},
                { $pull: { file: fileId, sharedFile: fileId, receivedFile: fileId } }
            );

            return res.json({ message: "File and all shared instances deleted permanently" });
        }

        res.status(403).json({ error: "You do not have permission to delete this file" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.editSharedFile = async (req, res) => {
    try {
        const fileId = req.params.id;

        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        const file = await File.findById(fileId);
        if (!file) {
            return res.status(404).json({ error: "File not found" });
        }

        // Check access
        const access = await AccessRequest.findOne({
            file: fileId,
            receiver: req.user._id
        });

        const isOwner = file.owner.toString() === req.user._id.toString();
        const canEdit = access && access.canEdit;

        if (!isOwner && !canEdit) {
            return res.status(403).json({ error: "You do not have permission to edit this file" });
        }

        // Update ONLY url and type (name stays same)
        file.url = req.file.path;
        file.fileType = req.file.mimetype;

        await file.save();

        res.json({
            message: "File updated successfully",
            file
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
