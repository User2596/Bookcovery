// Book routes
const express = require('express');
const authMiddleware = require('../middleware/auth');
const { getBooks, getBook, saveBook, addReview, removeReview, searchBooks } = require('../controllers/bookController');

const router = express.Router();

router.get('/', getBooks);
router.get('/search', authMiddleware, searchBooks);
router.get('/:bookid', getBook);
router.put('/:bookid/saves', authMiddleware, saveBook);
router.post('/:bookid/reviews', authMiddleware, addReview);
router.delete('/:bookid/reviews', authMiddleware, removeReview);

module.exports = router;
