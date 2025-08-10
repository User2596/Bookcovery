// Suggestion model for Book Recommendation System
const mongoose = require('mongoose');

const SuggestionSchema = new mongoose.Schema({
    bookId: { type: String, required: true },
    bookDetails: {
        bookid: String,
        author: String,
        thumbnail: String,
        name: String,
        description: String,
        categories: [String]
    },
    suggestedBy: { type: String, required: true }, // username
    suggestedTo: { type: String, required: true }, // username  
    message: { type: String, default: '' },
    status: {
        type: String,
        enum: ['pending', 'viewed', 'accepted', 'rejected'],
        default: 'pending'
    },
    created: { type: Date, default: Date.now }
});

// Prevent duplicate suggestions
SuggestionSchema.index({ bookId: 1, suggestedBy: 1, suggestedTo: 1 }, { unique: true });

module.exports = mongoose.model('Suggestion', SuggestionSchema);
