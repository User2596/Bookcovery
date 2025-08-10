// Book model for Book Recommendation System
const mongoose = require('mongoose');

const RatingSchema = new mongoose.Schema({
    username: String,
    useremail: String,
    rating: { type: Number, min: 1, max: 5, required: true },
    review: { type: String, default: null },
    created: { type: Date, default: Date.now }
});

const BookSchema = new mongoose.Schema({
    bookid: { type: String, required: true, unique: true },
    author: { type: String, required: true },
    thumbnail: String,
    name: { type: String, required: true },
    description: String,
    categories: [String],
    ratings: [RatingSchema],
    savesCount: { type: Number, default: 0 }
});

module.exports = mongoose.model('Book', BookSchema);
