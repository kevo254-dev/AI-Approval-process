const multer = require('multer');
const path = require('path');
const fs = require('fs');
const config = require('../config/env');

// Ensure upload directory exists
const uploadDir = config.uploadDir;
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter for allowed file types
const fileFilter = (req, file, cb) => {
    // Allowed extensions
    const allowedExtensions = /pdf|dwg|dxf|jpg|jpeg|png|gif|doc|docx/;
    const allowedMimeTypes = /application\/pdf|image\/jpeg|image\/jpg|image\/png|image\/gif|application\/msword|application\/vnd.openxmlformats-officedocument.wordprocessingml.document|application\/acad|application\/x-acad|application\/autocad_dwg|image\/x-dwg|application\/dwg|application\/x-dwg|application\/x-autocad|image\/vnd.dwg|drawing\/x-dwg/;

    const extname = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedMimeTypes.test(file.mimetype);

    if (extname || mimetype) {
        return cb(null, true);
    } else {
        cb(new Error('Invalid file type. Allowed types: PDF, DWG, DXF, JPG, JPEG, PNG, GIF, DOC, DOCX'));
    }
};

// Multer upload configuration
const upload = multer({
    storage: storage,
    limits: {
        fileSize: config.maxFileSize // 50MB default
    },
    fileFilter: fileFilter
});

// Middleware for single file upload
exports.uploadSingle = (fieldName) => {
    return (req, res, next) => {
        const uploadMiddleware = upload.single(fieldName);

        uploadMiddleware(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({
                        success: false,
                        error: `File too large. Maximum size is ${config.maxFileSize / 1024 / 1024}MB`
                    });
                }
                return res.status(400).json({
                    success: false,
                    error: err.message
                });
            } else if (err) {
                return res.status(400).json({
                    success: false,
                    error: err.message
                });
            }
            next();
        });
    };
};

// Middleware for multiple file uploads
exports.uploadMultiple = (fieldName, maxCount = 10) => {
    return (req, res, next) => {
        const uploadMiddleware = upload.array(fieldName, maxCount);

        uploadMiddleware(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({
                        success: false,
                        error: `File too large. Maximum size is ${config.maxFileSize / 1024 / 1024}MB`
                    });
                }
                if (err.code === 'LIMIT_UNEXPECTED_FILE') {
                    return res.status(400).json({
                        success: false,
                        error: `Too many files. Maximum ${maxCount} files allowed`
                    });
                }
                return res.status(400).json({
                    success: false,
                    error: err.message
                });
            } else if (err) {
                return res.status(400).json({
                    success: false,
                    error: err.message
                });
            }
            next();
        });
    };
};

// Middleware for multiple fields
exports.uploadFields = (fields) => {
    return (req, res, next) => {
        const uploadMiddleware = upload.fields(fields);

        uploadMiddleware(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({
                        success: false,
                        error: `File too large. Maximum size is ${config.maxFileSize / 1024 / 1024}MB`
                    });
                }
                return res.status(400).json({
                    success: false,
                    error: err.message
                });
            } else if (err) {
                return res.status(400).json({
                    success: false,
                    error: err.message
                });
            }
            next();
        });
    };
};
