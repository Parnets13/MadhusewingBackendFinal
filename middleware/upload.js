const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    // Accept images for 'images' field
    if (file.fieldname === 'images') {
      const imageTypes = /jpeg|jpg|png|gif|webp/;
      const extname = imageTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = imageTypes.test(file.mimetype);

      if (mimetype && extname) {
        return cb(null, true);
      } else {
        cb(new Error('Only image files are allowed for images field!'));
      }
    }
    // Accept ZIP files for 'designFile' field
    else if (file.fieldname === 'designFile') {
      const zipTypes = /zip/;
      const extname = zipTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = file.mimetype === 'application/zip' || file.mimetype === 'application/x-zip-compressed';

      if (mimetype || extname) {
        return cb(null, true);
      } else {
        cb(new Error('Only ZIP files are allowed for design file!'));
      }
    }
    // For other fields, accept images by default
    else {
      const imageTypes = /jpeg|jpg|png|gif|webp/;
      const extname = imageTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = imageTypes.test(file.mimetype);

      if (mimetype && extname) {
        return cb(null, true);
      } else {
        cb(new Error('Only image files are allowed!'));
      }
    }
  }
});

module.exports = upload;
