// Server entry point with enhanced logging
const mongoose = require('mongoose');
const config = require('./config');
const app = require('./app');

const port = process.env.PORT || 5000;

// Enhanced logging with colors and emojis
const log = {
    info: (msg) => console.log(`\x1b[36m[INFO] ${msg}\x1b[0m`),
    success: (msg) => console.log(`\x1b[32m[SUCCESS] ✅ ${msg}\x1b[0m`),
    error: (msg) => console.log(`\x1b[31m[ERROR] ❌ ${msg}\x1b[0m`),
    warn: (msg) => console.log(`\x1b[33m[WARN] ⚠️  ${msg}\x1b[0m`),
    divider: () => console.log(`\x1b[35m${'━'.repeat(60)}\x1b[0m`)
};

console.clear();
log.divider();
console.log(`\x1b[35m       📚 Bookcovery Backend Server Starting...\x1b[0m`);
log.divider();

// Test Python service connectivity
const testPythonService = async () => {
    try {
        const fetch = require('node-fetch');
        const recommendationServiceUrl = process.env.RECOMMENDATION_SERVICE_URL || 'http://localhost:8000';
        const response = await fetch(`${recommendationServiceUrl}/health`);
        if (response.ok) {
            log.success('Python recommendation service is connected! 🐍');
            return true;
        }
    } catch (error) {
        log.warn('Python service not available (will retry when needed) 🐍');
        return false;
    }
};

// MongoDB connection with detailed logging
mongoose.connect(config.mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
    .then(async () => {
        log.success('MongoDB connected successfully! 🍃');

        // Check database collections
        const collections = await mongoose.connection.db.listCollections().toArray();
        log.info(`Database collections: ${collections.map(c => c.name).join(', ')}`);

        // Count documents in main collections
        try {
            const User = require('./models/user');
            const Book = require('./models/book');

            const userCount = await User.countDocuments();
            const bookCount = await Book.countDocuments();

            log.info(`Current data: ${userCount} users, ${bookCount} books`);

            if (userCount === 0) {
                log.warn('No users found! Run: node scripts/seedUsers.js');
            }
            if (bookCount === 0) {
                log.warn('No books found! Run: node scripts/seedBooks.js');
            }
        } catch (error) {
            log.error(`Error checking collections: ${error.message}`);
        }

        // Test Python service
        await testPythonService();

        // Start the server
        const server = app.listen(port, () => {
            log.divider();
            log.success(`🚀 Backend server is running!`);
            log.info(`🌐 URL: http://localhost:${port}`);
            log.info(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
            log.info(`📊 API Endpoints:`);
            log.info(`   • POST /api/auth/login - User login`);
            log.info(`   • POST /api/auth/register - User registration`);
            log.info(`   • GET  /api/books - Get all books`);
            log.info(`   • GET  /api/recommendations - Get personalized recommendations`);
            log.info(`   • POST /api/books/save - Save a book`);
            log.divider();
            console.log(`\x1b[36m💡 Demo Login Credentials:\x1b[0m`);
            console.log(`   📧 alice@demo.com    🔑 demo123`);
            console.log(`   📧 bob@demo.com      🔑 demo123`);
            console.log(`   📧 carol@demo.com    🔑 demo123`);
            console.log(`   📧 demo@example.com  🔑 password123`);
            log.divider();
        });

        // Enhanced error handling
        server.on('error', (error) => {
            if (error.code === 'EADDRINUSE') {
                log.error(`Port ${port} is already in use!`);
                process.exit(1);
            } else {
                log.error(`Server error: ${error.message}`);
            }
        });

        // Graceful shutdown
        process.on('SIGINT', async () => {
            log.info('Shutting down gracefully...');
            server.close(() => {
                mongoose.connection.close(() => {
                    log.success('Server and database connections closed');
                    process.exit(0);
                });
            });
        });

    })
    .catch(err => {
        log.error(`MongoDB connection failed: ${err.message}`);
        log.error(`Connection URI: ${config.mongoUri}`);
        log.warn('Make sure MongoDB is running and the connection string is correct');
        process.exit(1);
    });

// Log any unhandled errors
process.on('unhandledRejection', (reason, promise) => {
    log.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
});

process.on('uncaughtException', (error) => {
    log.error(`Uncaught Exception: ${error.message}`);
    process.exit(1);
});
