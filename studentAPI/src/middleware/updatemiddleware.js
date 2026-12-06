const multer = require('multer');
const path = require('path');

const storage = multer.memoryStorage();

const allowed_extensions = ['.jpg', '.jpeg', '.png', '.webp'];

const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    const allowed_mime_types = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowed_extensions.includes(ext) || !allowed_mime_types.includes(file.mimetype)) {
        const err = new Error('Only JPG, JPEG, PNG, and WEBP images are allowed.');
        err.statusCode = 400;
        return cb(err);
    }

    cb(null, true);
};

const upload = multer({ 
    storage : storage,
    limits: { fileSize: 5 * 1024 * 1024 }, 
    fileFilter: fileFilter 
});

module.exports = upload;