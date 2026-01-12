const express = require('express');
const router = express.Router();

// 1. Import Middlewares
const auth = require('../middleware/auth');
const upload = require('../middleware/multer'); // Make sure this exports the multer instance

// 2. Import Controller
const fileController = require('../controllers/fileController');

// 3. Define Routes
// Double check that fileController.uploadFile is not undefined
router.post('/upload', auth, upload.single('file'), fileController.uploadFile);
router.get('/myfiles', auth, fileController.getUserFiles);
router.delete('/:id', auth, fileController.deleteFile);

module.exports = router;