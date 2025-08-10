// User model for Book Recommendation System
const mongoose = require('mongoose');

const FriendRequestSchema = new mongoose.Schema({
    from: { type: String, required: true }, // email of the person sending request
    fromName: { type: String, required: true }, // name of the person sending request
    status: { type: String, enum: ['pending', 'accept', 'decline'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
});

const SentRequestSchema = new mongoose.Schema({
    to: { type: String, required: true }, // email of the person receiving request
    toName: { type: String, required: true }, // name of the person receiving request
    status: { type: String, enum: ['pending', 'accept', 'decline'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
});

const FriendSchema = new mongoose.Schema({
    email: { type: String, required: true },
    friendSince: { type: Date, default: Date.now },
    suggestedBooks: [
        {
            bookid: String,
            thumbnail: String,
            name: String,
            author: String
        }
    ]
});

const ReviewSchema = new mongoose.Schema({
    bookid: { type: String, required: true },
    thumbnail: String,
    name: String,
    rating: { type: Number, min: 1, max: 5, required: true },
    review: { type: String, default: null },
    created: { type: Date, default: Date.now }
});

const SavedSchema = new mongoose.Schema({
    bookid: { type: String, required: true },
    thumbnail: String,
    name: String,
    savedAt: { type: Date, default: Date.now }
});

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    bio: { type: String, default: '' },
    passwordHash: { type: String, required: true },
    created: { type: Date, default: Date.now },
    lastLoggedIn: { type: Date },
    friends: [FriendSchema],
    friendRequests: [FriendRequestSchema], // Incoming requests
    sentRequests: [SentRequestSchema],     // Outgoing requests
    reviews: [ReviewSchema],
    saved: [SavedSchema]
});

module.exports = mongoose.model('User', UserSchema);
