const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');

// Simple admin check inline or separate middleware
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') return res.status(403).json({ msg: "Admin access denied" });
    next();
};

router.get('/all-files', auth, isAdmin, adminController.getAllFilesAdmin);
router.get('/stats', auth, isAdmin, adminController.getStats);

module.exports = router;