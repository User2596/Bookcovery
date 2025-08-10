// Config for Book Recommendation System
require('dotenv').config();

module.exports = {
    mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/bookrec',
    jwtSecret: process.env.JWT_SECRET || 'changeme',
    jwtExpiry: process.env.JWT_EXPIRY || '7d'
};
