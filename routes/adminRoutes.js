const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');

router.get('/all-data', auth, adminController.getAdminStats);
module.exports = router;