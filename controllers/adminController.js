const User = require('../models/User');
const File = require('../models/File');
const AccessRequest = require('../models/AccessRequest');

exports.getAdminStats = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // 1. Efficient User Stats Aggregation
        const userStatsPipeline = [
            {
                $project: {
                    name: 1,
                    email: 1,
                    role: 1,
                    ownedFilesCount: { $size: { $ifNull: ["$file", []] } },
                    sharedFilesCount: { $size: { $ifNull: ["$sharedFile", []] } }, // Files I shared
                    receivedFilesCount: { $size: { $ifNull: ["$receivedFile", []] } } // Files shared with me
                }
            },
            { $skip: skip },
            { $limit: limit }
        ];

        // 2. Efficient File Stats Aggregation
        const fileStatsPipeline = [
            {
                $lookup: {
                    from: 'users', // Collection name for User model
                    localField: 'owner',
                    foreignField: '_id',
                    as: 'ownerDetails'
                }
            },
            {
                $unwind: { path: "$ownerDetails", preserveNullAndEmptyArrays: true }
            },
            {
                $lookup: {
                    from: 'accessrequests', // Collection name for AccessRequest model
                    localField: '_id',
                    foreignField: 'file',
                    as: 'shares'
                }
            },
            {
                $project: {
                    name: 1,
                    url: 1,
                    fileType: 1,
                    createdAt: 1,
                    updatedAt: 1,
                    shareCount: { $size: "$shares" },
                    owner: {
                        name: "$ownerDetails.name",
                        email: "$ownerDetails.email"
                    }
                }
            },
            { $sort: { createdAt: -1 } }, // Newest files first
            { $skip: skip }, // Note: skip/limit here applies to the same page/limit params. 
            // Ideally, you'd want separate params, but for a combined dashboard, this is common behavior.
            { $limit: limit }
        ];

        // Run both aggregations and counts in parallel
        const [users, files, totalUsers, totalFiles] = await Promise.all([
            User.aggregate(userStatsPipeline),
            File.aggregate(fileStatsPipeline),
            User.countDocuments(),
            File.countDocuments()
        ]);

        res.json({
            meta: {
                page,
                limit,
                totalUsers,
                totalFiles,
                totalPages: Math.ceil(Math.max(totalUsers, totalFiles) / limit)
            },
            users,
            files
        });

    } catch (err) {
        console.error("Admin Stats Error:", err);
        res.status(500).json({ error: err.message });
    }
};