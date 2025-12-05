require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const connectDB = require('./config/database');
const config = require('./config/env');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');

// Import routes
const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const professionalRoutes = require('./routes/professionals');
const dashboardRoutes = require('./routes/dashboard');
const paymentRoutes = require('./routes/payments');

// Initialize Express app
const app = express();

// Connect to database
connectDB();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: config.frontendUrl,
  credentials: true
}));

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Logging middleware
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Static files
app.use('/uploads', express.static(config.uploadDir));

// Rate limiting
app.use('/api/', apiLimiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Instant Approval Processes API is running',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
    developers: config.contact.developers,
    contact: config.contact.phone
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/professionals', professionalRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/payments', paymentRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Instant Approval Processes API',
    version: '1.0.0',
    description: 'Building Plan Approval System for Kenya County Governments',
    developers: config.contact.developers,
    contact: config.contact.phone,
    sdgAlignment: ['SDG 9: Industry, Innovation, Infrastructure', 'SDG 11: Sustainable Cities and Communities', 'SDG 16: Peace, Justice, Strong Institutions']
  });
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Global error handler
app.use(errorHandler);

// Graceful shutdown handler
const shutdown = async (signal) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);

  // Close server
  server.close(() => {
    console.log('✅ HTTP server closed');
  });

  // Give existing connections time to finish
  setTimeout(() => {
    console.log('⚠️  Forcing shutdown');
    process.exit(0);
  }, 10000);
};

// Start server
const PORT = config.port || 5000;
const server = app.listen(PORT, () => {
  console.log('');
  console.log('================================================');
  console.log('   INSTANT APPROVAL PROCESSES - Backend API   ');
  console.log('================================================');
  console.log(`🚀 Server running in ${config.nodeEnv} mode`);
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`👨‍💻 Developers: ${config.contact.developers}`);
  console.log(`📞 Contact: ${config.contact.phone}`);
  console.log('================================================');
  console.log('');
});

// Handle shutdown signals
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Handle unhandled rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err.message);
  shutdown('Unhandled Rejection');
});

module.exports = app;
