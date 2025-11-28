const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// Configure Cloudinary storage
let storage;
if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  try {
    storage = new CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: 'carrymate/travelers',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 1000, height: 1000, crop: 'limit' }],
      },
    });
  } catch (error) {
    console.warn('Cloudinary configuration error, using memory storage:', error.message);
    storage = multer.memoryStorage();
  }
} else {
  // Fallback to memory storage if Cloudinary is not configured
  console.warn('Cloudinary credentials not found, using memory storage');
  storage = multer.memoryStorage();
}

// File filter
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: fileFilter,
});

// Middleware for single file upload
exports.uploadPhoto = upload.single('spacePhoto');

// Middleware to handle upload errors
exports.handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'File size too large. Maximum size is 5MB',
          code: 'FILE_TOO_LARGE',
        },
      });
    }
  }

  if (err) {
    return res.status(400).json({
      success: false,
      error: {
        message: err.message || 'File upload error',
        code: 'UPLOAD_ERROR',
      },
    });
  }

  next();
};

