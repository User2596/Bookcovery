// User controller for user operations
const bcrypt = require('bcrypt');
const User = require('../models/user');

const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('-passwordHash');
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Populate friends with full user data and preserve suggestedBooks
        const friendsData = await Promise.all(
            user.friends.map(async (friend) => {
                console.log('Processing friend:', friend.email, 'suggestedBooks:', friend.suggestedBooks);
                const friendUser = await User.findOne({ email: friend.email }).select('name email bio');
                return friendUser ? {
                    ...friendUser.toObject(),
                    friendSince: friend.friendSince,
                    suggestedBooks: friend.suggestedBooks || []
                } : null;
            })
        );

        // Filter out any null results (users that might have been deleted)
        const validFriends = friendsData.filter(friend => friend !== null);

        res.json({
            ...user.toObject(),
            friends: validFriends
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateMe = async (req, res) => {
    try {
        const { name, bio } = req.body;
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (name) user.name = name;
        if (bio !== undefined) user.bio = bio;

        await user.save();

        const userResponse = await User.findById(req.user.userId).select('-passwordHash');
        res.json(userResponse);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Current password and new password are required' });
        }

        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Verify current password
        const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!isCurrentPasswordValid) {
            return res.status(400).json({ error: 'Current password is incorrect' });
        }

        // Hash new password and update
        user.passwordHash = await bcrypt.hash(newPassword, 12);
        await user.save();

        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const addFriend = async (req, res) => {
    try {
        const { friendEmail } = req.body;

        if (!friendEmail) {
            return res.status(400).json({ error: 'Friend email is required' });
        }

        const user = await User.findById(req.user.userId);
        const friend = await User.findOne({ email: friendEmail });

        if (!friend) {
            return res.status(404).json({ error: 'Friend not found' });
        }

        if (user.email === friendEmail) {
            return res.status(400).json({ error: 'Cannot add yourself as friend' });
        }

        // Check if already friends
        const existingFriend = user.friends.find(f => f.email === friendEmail);
        if (existingFriend) {
            return res.status(400).json({ error: 'Already friends' });
        }

        user.friends.push({ email: friendEmail });
        await user.save();

        res.json({ message: 'Friend added successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const suggestBook = async (req, res) => {
    try {
        const { friendEmail, bookId, bookDetails } = req.body;

        if (!bookId || !bookDetails || !friendEmail) {
            return res.status(400).json({ error: 'Book ID, book details, and friend email are required' });
        }

        // Get current user to verify friendship
        const currentUser = await User.findById(req.user.userId);
        if (!currentUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Find the friend user (recipient of the suggestion)
        const friend = await User.findOne({ email: friendEmail });
        if (!friend) {
            return res.status(404).json({ error: 'Friend not found' });
        }

        // Verify they are friends - check if friendEmail is in current user's friends list
        const isFriend = currentUser.friends.some(f => f.email === friendEmail);
        if (!isFriend) {
            return res.status(400).json({ error: 'Not friends with this user' });
        }

        // Find the current user's entry in the friend's friends list
        const friendshipEntry = friend.friends.find(f => f.email === currentUser.email);
        if (!friendshipEntry) {
            return res.status(400).json({ error: 'Friendship not found' });
        }

        // Check if this user has already suggested this book to this friend
        const alreadySuggested = friendshipEntry.suggestedBooks.find(b => b.bookid === bookId);
        if (alreadySuggested) {
            return res.status(400).json({ error: 'You have already suggested this book to this friend' });
        }

        // Add suggestion to the recipient's friend entry for the suggester
        friendshipEntry.suggestedBooks.push({
            bookid: bookId,
            thumbnail: bookDetails.thumbnail,
            name: bookDetails.name,
            author: bookDetails.author
        });

        await friend.save();

        res.json({ message: 'Book suggested successfully' });
    } catch (error) {
        console.error('Error suggesting book:', error);
        res.status(500).json({ error: error.message });
    }
};

const findSimilarUsers = async (req, res) => {
    try {
        const currentUser = await User.findById(req.user.userId);

        // Get all users except current user
        const users = await User.find({
            _id: { $ne: req.user.userId }
        }).select('name email saved reviews friends');

        // Get current user's book interests
        const currentUserBookIds = [
            ...currentUser.saved.map(s => s.bookid),
            ...currentUser.reviews.map(r => r.bookid)
        ];

        // Get existing friends' emails
        const friendEmails = currentUser.friends.map(f => f.email);

        // Calculate similarity with each user
        const similarities = users
            .filter(user => !friendEmails.includes(user.email)) // Exclude existing friends
            .map(user => {
                const userBookIds = [
                    ...user.saved.map(s => s.bookid),
                    ...user.reviews.map(r => r.bookid)
                ];

                // Calculate common books
                const commonBooks = currentUserBookIds.filter(id =>
                    userBookIds.includes(id)
                ).length;

                return {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    commonBooks,
                    totalBooks: userBookIds.length
                };
            })
            .filter(user => user.commonBooks > 0) // Only show users with common interests
            .sort((a, b) => b.commonBooks - a.commonBooks) // Sort by most common books
            .slice(0, 10); // Limit to 10 users

        res.json({ users: similarities });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const sendFriendRequest = async (req, res) => {
    try {
        const { userId } = req.body;
        const currentUser = await User.findById(req.user.userId);
        const targetUser = await User.findById(userId);

        if (!targetUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Check if already friends
        const existingFriend = currentUser.friends.find(f => f.email === targetUser.email);
        if (existingFriend) {
            return res.status(400).json({ error: 'Already friends' });
        }

        // Check if request already sent
        const existingRequest = targetUser.friendRequests?.find(r =>
            r.from === currentUser.email && r.status === 'pending'
        );

        if (existingRequest) {
            return res.status(400).json({ error: 'Friend request already sent' });
        }

        // Add friend request to target user
        if (!targetUser.friendRequests) {
            targetUser.friendRequests = [];
        }

        targetUser.friendRequests.push({
            from: currentUser.email,
            fromName: currentUser.name,
            status: 'pending',
            createdAt: new Date()
        });

        await targetUser.save();

        res.json({ message: 'Friend request sent successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const respondFriendRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const { response } = req.body; // 'accept' or 'decline'

        const currentUser = await User.findById(req.user.userId);
        const friendRequest = currentUser.friendRequests?.find(r =>
            r._id.toString() === requestId
        );

        if (!friendRequest) {
            return res.status(404).json({ error: 'Friend request not found' });
        }

        if (friendRequest.status !== 'pending') {
            return res.status(400).json({ error: 'Friend request already responded to' });
        }

        friendRequest.status = response;

        if (response === 'accept') {
            // Add each other as friends
            const requester = await User.findOne({ email: friendRequest.from });

            if (requester) {
                currentUser.friends.push({
                    email: requester.email,
                    friendSince: new Date()
                });

                requester.friends.push({
                    email: currentUser.email,
                    friendSince: new Date()
                });

                await requester.save();
            }
        }

        await currentUser.save();

        res.json({
            message: `Friend request ${response}ed successfully`,
            status: response
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getUserProfile = async (req, res) => {
    try {
        const { email } = req.params;
        const user = await User.findOne({ email }).select('-passwordHash');

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Get last 3 saves and reviews
        const lastSaves = user.saved.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt)).slice(0, 3);
        const lastReviews = user.reviews.sort((a, b) => new Date(b.created) - new Date(a.created)).slice(0, 3);

        res.json({
            user,
            lastSaves,
            lastReviews
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const sendFriendRequestByEmail = async (req, res) => {
    try {
        const { friendEmail, email } = req.body;
        const targetEmail = friendEmail || email; // Support both field names
        const currentUser = await User.findById(req.user.userId);
        const targetUser = await User.findOne({ email: targetEmail });

        if (!targetUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (currentUser.email === targetEmail) {
            return res.status(400).json({ error: 'Cannot add yourself as friend' });
        }

        // Check if already friends
        const existingFriend = currentUser.friends.find(f => f.email === targetEmail);
        if (existingFriend) {
            return res.status(400).json({ error: 'Already friends' });
        }

        // Check if request already sent
        const existingRequest = targetUser.friendRequests?.find(r =>
            r.from === currentUser.email && r.status === 'pending'
        );

        if (existingRequest) {
            return res.status(400).json({ error: 'Friend request already sent' });
        }

        // Add friend request to target user's incoming requests
        if (!targetUser.friendRequests) {
            targetUser.friendRequests = [];
        }

        targetUser.friendRequests.push({
            from: currentUser.email,
            fromName: currentUser.name,
            status: 'pending',
            createdAt: new Date()
        });

        // Add friend request to current user's outgoing requests
        if (!currentUser.sentRequests) {
            currentUser.sentRequests = [];
        }

        currentUser.sentRequests.push({
            to: targetEmail,
            toName: targetUser.name,
            status: 'pending',
            createdAt: new Date()
        });

        await Promise.all([targetUser.save(), currentUser.save()]);

        res.json({ message: 'Friend request sent successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const removeFriend = async (req, res) => {
    try {
        const { friendEmail } = req.body;
        const currentUser = await User.findById(req.user.userId);
        const friend = await User.findOne({ email: friendEmail });

        if (!friend) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Remove from current user's friends
        currentUser.friends = currentUser.friends.filter(f => f.email !== friendEmail);

        // Remove from friend's friends
        friend.friends = friend.friends.filter(f => f.email !== currentUser.email);

        await Promise.all([currentUser.save(), friend.save()]);

        res.json({ message: 'Friend removed successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const addFriendDirect = async (req, res) => {
    try {
        const { friendEmail } = req.body;
        const currentUser = await User.findById(req.user.userId);
        const friend = await User.findOne({ email: friendEmail });

        if (!friend) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (friend._id.toString() === currentUser._id.toString()) {
            return res.status(400).json({ error: 'You cannot add yourself as a friend' });
        }

        // Check if already friends
        const alreadyFriends = currentUser.friends.some(f => f.email === friendEmail);
        if (alreadyFriends) {
            return res.status(400).json({ error: 'Already friends with this user' });
        }

        // Add friend to current user's friends list
        currentUser.friends.push({
            email: friend.email,
            friendSince: new Date()
        });

        // Add current user to friend's friends list
        friend.friends.push({
            email: currentUser.email,
            friendSince: new Date()
        });

        // Remove the friend request from current user's incoming requests
        if (currentUser.friendRequests) {
            currentUser.friendRequests = currentUser.friendRequests.filter(
                request => request.from !== friendEmail || request.status !== 'pending'
            );
        }

        // Remove the friend request from friend's outgoing requests
        if (friend.sentRequests) {
            friend.sentRequests = friend.sentRequests.filter(
                request => request.to !== currentUser.email || request.status !== 'pending'
            );
        }

        await Promise.all([currentUser.save(), friend.save()]);

        res.json({ message: 'Friend added successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const cancelFriendRequest = async (req, res) => {
    try {
        const { recipientEmail } = req.body;
        const currentUser = await User.findById(req.user.userId);
        const targetUser = await User.findOne({ email: recipientEmail });

        if (!targetUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Remove from current user's sent requests
        if (currentUser.sentRequests) {
            currentUser.sentRequests = currentUser.sentRequests.filter(r => r.to !== recipientEmail);
        }

        // Remove from target user's friend requests
        if (targetUser.friendRequests) {
            targetUser.friendRequests = targetUser.friendRequests.filter(r =>
                r.from !== currentUser.email || r.status !== 'pending'
            );
        }

        await Promise.all([currentUser.save(), targetUser.save()]);

        res.json({ message: 'Friend request cancelled successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const rejectFriendRequest = async (req, res) => {
    try {
        console.log('[DEBUG] Reject friend request called with body:', req.body);
        const { requesterEmail } = req.body;
        const currentUser = await User.findById(req.user.userId);
        const requester = await User.findOne({ email: requesterEmail });

        console.log('[DEBUG] Current user found:', !!currentUser);
        console.log('[DEBUG] Requester found:', !!requester);

        if (!requester) {
            console.log('[ERROR] Requester not found:', requesterEmail);
            return res.status(404).json({ error: 'User not found' });
        }

        // Remove the friend request from current user's incoming requests
        if (currentUser.friendRequests) {
            const beforeCount = currentUser.friendRequests.length;
            currentUser.friendRequests = currentUser.friendRequests.filter(
                request => request.from !== requesterEmail || request.status !== 'pending'
            );
            const afterCount = currentUser.friendRequests.length;
            console.log('[DEBUG] Removed from current user requests:', beforeCount - afterCount);
        }

        // Remove the friend request from requester's outgoing requests
        if (requester.sentRequests) {
            const beforeCount = requester.sentRequests.length;
            requester.sentRequests = requester.sentRequests.filter(
                request => request.to !== currentUser.email || request.status !== 'pending'
            );
            const afterCount = requester.sentRequests.length;
            console.log('[DEBUG] Removed from requester sent requests:', beforeCount - afterCount);
        }

        await Promise.all([currentUser.save(), requester.save()]);
        console.log('[SUCCESS] Friend request rejected successfully');

        res.json({ message: 'Friend request rejected successfully' });
    } catch (error) {
        console.error('[ERROR] Reject friend request error:', error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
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
};
