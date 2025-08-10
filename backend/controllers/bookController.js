// Book controller for book operations
const Book = require('../models/book');
const User = require('../models/user');

const getBooks = async (req, res) => {
    try {
        const { search, category, sort = 'name' } = req.query;

        let query = {};

        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        if (category) {
            query.categories = { $in: [category] };
        }

        let books = await Book.find(query);

        // Calculate average rating and add to each book
        books = books.map(book => {
            const avgRating = book.ratings.length > 0
                ? book.ratings.reduce((sum, r) => sum + r.rating, 0) / book.ratings.length
                : 0;
            return { ...book.toObject(), avgRating };
        });

        // Sort books
        if (sort === 'rating') {
            books.sort((a, b) => b.avgRating - a.avgRating);
        } else if (sort === 'saves') {
            books.sort((a, b) => b.savesCount - a.savesCount);
        } else {
            books.sort((a, b) => a.name.localeCompare(b.name));
        }

        res.json(books);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getBook = async (req, res) => {
    try {
        const { bookid } = req.params;
        const book = await Book.findOne({ bookid });

        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }

        // Calculate average rating
        const avgRating = book.ratings.length > 0
            ? book.ratings.reduce((sum, r) => sum + r.rating, 0) / book.ratings.length
            : 0;

        res.json({ ...book.toObject(), avgRating });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const saveBook = async (req, res) => {
    try {
        const { bookid } = req.params;
        const { action } = req.body; // "save" or "unsave"

        if (!action || !['save', 'unsave'].includes(action)) {
            return res.status(400).json({ error: 'Action must be "save" or "unsave"' });
        }

        const user = await User.findById(req.user.userId);
        const book = await Book.findOne({ bookid });

        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }

        if (action === 'save') {
            // Check if already saved
            const alreadySaved = user.saved.find(s => s.bookid === bookid);
            if (alreadySaved) {
                return res.status(400).json({ error: 'Book already saved' });
            }

            user.saved.push({
                bookid,
                thumbnail: book.thumbnail,
                name: book.name
            });
            book.savesCount += 1;
        } else {
            // Remove from saved
            user.saved = user.saved.filter(s => s.bookid !== bookid);
            book.savesCount = Math.max(0, book.savesCount - 1);
        }

        await Promise.all([user.save(), book.save()]);

        res.json({ message: `Book ${action}d successfully`, savesCount: book.savesCount });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const addReview = async (req, res) => {
    try {
        const { bookid } = req.params;
        const { rating, review } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }

        const user = await User.findById(req.user.userId);
        const book = await Book.findOne({ bookid });

        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }

        // Check if user already reviewed this book
        const existingReviewIndex = book.ratings.findIndex(r => r.useremail === user.email);
        const existingUserReviewIndex = user.reviews.findIndex(r => r.bookid === bookid);

        const reviewData = {
            username: user.name,
            useremail: user.email,
            rating,
            review: review || null
        };

        const userReviewData = {
            bookid,
            thumbnail: book.thumbnail,
            name: book.name,
            rating,
            review: review || null
        };

        if (existingReviewIndex >= 0) {
            // Update existing review
            book.ratings[existingReviewIndex] = { ...book.ratings[existingReviewIndex], ...reviewData };
            user.reviews[existingUserReviewIndex] = { ...user.reviews[existingUserReviewIndex], ...userReviewData };
        } else {
            // Add new review
            book.ratings.push(reviewData);
            user.reviews.push(userReviewData);
        }

        await Promise.all([book.save(), user.save()]);

        res.json({ message: 'Review added successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const removeReview = async (req, res) => {
    try {
        const { bookid } = req.params;
        const user = await User.findById(req.user.userId);
        const book = await Book.findOne({ bookid });

        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }

        // Remove review from book's ratings
        const reviewIndex = book.ratings.findIndex(r => r.useremail === user.email);
        if (reviewIndex >= 0) {
            book.ratings.splice(reviewIndex, 1);
        }

        // Remove review from user's reviews
        const userReviewIndex = user.reviews.findIndex(r => r.bookid === bookid);
        if (userReviewIndex >= 0) {
            user.reviews.splice(userReviewIndex, 1);
        }

        await Promise.all([book.save(), user.save()]);

        res.json({ message: 'Review removed successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const searchBooks = async (req, res) => {
    try {
        const { q, sort = 'saves' } = req.query;

        if (!q || q.trim().length === 0) {
            return res.json([]);
        }

        const searchQuery = q.trim();

        // Create search query - search in title, name, and author fields
        let query = {
            $or: [
                { title: { $regex: searchQuery, $options: 'i' } },
                { name: { $regex: searchQuery, $options: 'i' } },
                { author: { $regex: searchQuery, $options: 'i' } }
            ]
        };

        let books = await Book.find(query);

        // Calculate stats for each book
        books = books.map(book => {
            const avgRating = book.ratings && book.ratings.length > 0
                ? book.ratings.reduce((sum, r) => sum + r.rating, 0) / book.ratings.length
                : 0;

            const saveCount = book.savesCount || 0;

            return {
                ...book.toObject(),
                avgRating: Math.round(avgRating * 10) / 10,
                saveCount
            };
        });

        // Sort results based on the sort parameter
        if (sort === 'rating') {
            books.sort((a, b) => b.avgRating - a.avgRating);
        } else if (sort === 'saves') {
            books.sort((a, b) => b.saveCount - a.saveCount);
        } else {
            // Default to alphabetical by title/name
            books.sort((a, b) => (a.title || a.name).localeCompare(b.title || b.name));
        }

        res.json(books);
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getBooks, getBook, saveBook, addReview, removeReview, searchBooks };
