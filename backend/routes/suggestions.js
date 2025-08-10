// Suggestion routes for Book Recommendation System
const express = require('express');
const router = express.Router();
const Suggestion = require('../models/Suggestion');
const User = require('../models/User');
const Book = require('../models/Book');
const auth = require('../middleware/auth');

// POST /api/suggestions - Create a new suggestion
router.post('/', auth, async (req, res) => {
    try {
        const { bookId, suggestedTo, message } = req.body;

        // Get the current user to get their email/name
        const currentUser = await User.findById(req.user.userId);
        if (!currentUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        const suggestedBy = currentUser.name; // Use name as identifier

        // Check if the suggestion already exists
        const existingSuggestion = await Suggestion.findOne({
            bookId,
            suggestedBy,
            suggestedTo
        });

        if (existingSuggestion) {
            return res.status(400).json({ error: 'You have already suggested this book to this friend' });
        }

        // Get book details
        const book = await Book.findOne({ bookid: bookId });
        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }

        // Verify that suggestedTo is in the user's friend list
        const isFriend = currentUser.friends.some(friend => friend.email === suggestedTo || friend.name === suggestedTo);

        if (!isFriend) {
            return res.status(400).json({ error: 'You can only suggest books to your friends' });
        }

        const suggestion = new Suggestion({
            bookId,
            bookDetails: {
                bookid: book.bookid,
                author: book.author,
                thumbnail: book.thumbnail,
                name: book.name,
                description: book.description,
                categories: book.categories
            },
            suggestedBy,
            suggestedTo,
            message
        });

        await suggestion.save();
        res.status(201).json(suggestion);
    } catch (error) {
        console.error('Error creating suggestion:', error);
        res.status(500).json({ error: 'Failed to create suggestion' });
    }
});

// GET /api/suggestions/received - Get suggestions received by the user
router.get('/received', auth, async (req, res) => {
    try {
        const currentUser = await User.findById(req.user.userId);
        if (!currentUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        const suggestions = await Suggestion.find({
            suggestedTo: currentUser.name
        }).sort({ created: -1 });

        res.json(suggestions);
    } catch (error) {
        console.error('Error fetching received suggestions:', error);
        res.status(500).json({ error: 'Failed to fetch suggestions' });
    }
});

// GET /api/suggestions/sent - Get suggestions sent by the user
router.get('/sent', auth, async (req, res) => {
    try {
        const currentUser = await User.findById(req.user.userId);
        if (!currentUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        const suggestions = await Suggestion.find({
            suggestedBy: currentUser.name
        }).sort({ created: -1 });

        res.json(suggestions);
    } catch (error) {
        console.error('Error fetching sent suggestions:', error);
        res.status(500).json({ error: 'Failed to fetch suggestions' });
    }
});

// PUT /api/suggestions/:id/status - Update suggestion status
router.put('/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;

        const currentUser = await User.findById(req.user.userId);
        if (!currentUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        const suggestion = await Suggestion.findOneAndUpdate(
            {
                _id: req.params.id,
                suggestedTo: currentUser.name
            },
            { status },
            { new: true }
        );

        if (!suggestion) {
            return res.status(404).json({ error: 'Suggestion not found' });
        }

        res.json(suggestion);
    } catch (error) {
        console.error('Error updating suggestion status:', error);
        res.status(500).json({ error: 'Failed to update suggestion' });
    }
});

module.exports = router;
