require('dotenv').config();

const config = {
    // Server
    port: process.env.PORT || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',

    // Database
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/iap_database',

    // JWT
    jwtSecret: process.env.JWT_SECRET,
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
    jwtExpire: process.env.JWT_EXPIRE || '24h',
    jwtRefreshExpire: process.env.JWT_REFRESH_EXPIRE || '7d',

    // Redis
    redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT) || 6379,
        password: process.env.REDIS_PASSWORD || undefined
    },

    // Email
    email: {
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT) || 587,
        user: process.env.EMAIL_USER,
        password: process.env.EMAIL_PASSWORD,
        from: process.env.EMAIL_FROM || 'noreply@instantapproval.co.ke'
    },

    // File Upload
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 52428800, // 50MB
    uploadDir: process.env.UPLOAD_DIR || 'uploads',

    // External Services
    aiServiceUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
    verificationServiceUrl: process.env.VERIFICATION_SERVICE_URL || 'http://localhost:8001',

    // Rate Limiting
    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutes
        maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
    },

    // CORS
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

    // Contact
    contact: {
        phone: process.env.CONTACT_PHONE || '0704072989',
        developers: process.env.DEVELOPERS || 'Kelvin Karani, Margaret Waithera'
    }
};

// Validate required environment variables
const requiredEnvVars = ['JWT_SECRET', 'JWT_REFRESH_SECRET'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0 && config.nodeEnv !== 'test') {
    console.error(`❌ Missing required environment variables: ${missingEnvVars.join(', ')}`);
    console.error('Please create a .env file based on .env.example');
    process.exit(1);
}

module.exports = config;
