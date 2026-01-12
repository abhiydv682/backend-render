const express = require('express');
const router = express.Router();
const fileController = require('../controllers/fileController');
const auth = require('../middleware/auth');
const { uploadFile } = require('../controllers/fileController');
const upload = require('../middleware/multer');

router.post('/upload', auth, upload.single('file'), uploadFile);
router.get('/myfiles', auth, fileController.getMyFiles);
router.post('/share', auth, fileController.shareFile);
router.get('/shared-with-me', auth, fileController.getSharedFiles);
router.get('/shared-by-me', auth, fileController.getFilesIShared);
router.delete('/share/:accessId', auth, fileController.revokeShare); 
router.delete('/:id', auth, fileController.deleteFile); 
router.put(
    '/edit/:id',
    auth,
    upload.single('file'),
    fileController.editSharedFile
);


module.exports = router;