// User routes
const express = require('express');
const authMiddleware = require('../middleware/auth');
const {
    getMe,
    updateMe,
    changePassword,
    addFriend,
    addFriendDirect,
    suggestBook,
    findSimilarUsers,
    sendFriendRequest,
    respondFriendRequest,
    getUserProfile,
    sendFriendRequestByEmail,
    removeFriend,
    cancelFriendRequest,
    rejectFriendRequest
} = require('../controllers/userController');

const router = express.Router();

router.get('/me', authMiddleware, getMe);
router.put('/me', authMiddleware, updateMe);
router.put('/me/password', authMiddleware, changePassword);
router.get('/profile/:email', authMiddleware, getUserProfile);
router.get('/find-friends', authMiddleware, findSimilarUsers);
router.post('/me/friends', authMiddleware, addFriend);
router.post('/add-friend-direct', authMiddleware, addFriendDirect);
router.post('/friend-request', authMiddleware, sendFriendRequest);
router.post('/friend-request-by-email', authMiddleware, sendFriendRequestByEmail);
router.post('/friend-request/:requestId/respond', authMiddleware, respondFriendRequest);
router.post('/cancel-friend-request', authMiddleware, cancelFriendRequest);
router.post('/reject-friend-request', authMiddleware, rejectFriendRequest);
router.post('/remove-friend', authMiddleware, removeFriend);
router.post('/suggest-book', authMiddleware, suggestBook);

module.exports = router;
