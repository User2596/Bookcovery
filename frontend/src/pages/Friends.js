import React, { useState, useEffect, useCallback } from 'react';
import { Users, Mail, Heart, Search, Check, X, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Friends = () => {
    const [activeTab, setActiveTab] = useState('friends');
    const [friends, setFriends] = useState([]);
    const [users, setUsers] = useState([]);
    const [friendRequestsTo, setFriendRequestsTo] = useState([]);
    const [friendRequestsFrom, setFriendRequestsFrom] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchEmail, setSearchEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const { user } = useAuth();

    const loadFriends = useCallback(async () => {
        try {
            const response = await fetch('/api/users/me', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                const userData = await response.json();
                const friendsData = userData.friends || [];
                // Filter out any null/undefined entries
                setFriends(friendsData.filter(friend => friend && (friend._id || friend.email)));
            }
        } catch (error) {
            console.error('Error loading friends:', error);
        }
    }, []);

    const loadUsers = useCallback(async () => {
        if (!user?.id) return;

        try {
            const response = await fetch('/api/users', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                const usersData = await response.json();
                // Ensure usersData is an array and filter out null/undefined entries
                const validUsers = Array.isArray(usersData) ? usersData.filter(u => u && (u._id || u.email)) : [];
                // Filter out current user and existing friends
                const filteredUsers = validUsers.filter(u =>
                    u._id !== user.id &&
                    !friends.some(f => f && f._id === u._id)
                );
                setUsers(filteredUsers);
            }
        } catch (error) {
            console.error('Error loading users:', error);
        }
    }, [user?.id, friends]);

    const loadFriendRequests = useCallback(async () => {
        try {
            const response = await fetch('/api/users/me', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                const userData = await response.json();
                const requestsTo = userData.friendRequests || [];
                const requestsFrom = userData.sentRequests || [];

                // Filter out any null/undefined entries
                setFriendRequestsTo(requestsTo.filter(req => req && req.from));
                setFriendRequestsFrom(requestsFrom.filter(req => req && req.to));
            }
        } catch (error) {
            console.error('Error loading friend requests:', error);
        }
    }, []);

    useEffect(() => {
        if (user) {
            loadFriends();
            loadUsers();
            loadFriendRequests();
        }
    }, [user, loadFriends, loadUsers, loadFriendRequests]);

    // Early return if user is not available
    if (!user) {
        return (
            <div className="min-h-screen bg-white py-8 flex items-center justify-center">
                <div className="text-center">
                    <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">Please log in</h3>
                    <p className="text-gray-500">You need to be logged in to view friends.</p>
                </div>
            </div>
        );
    }

    const sendFriendRequest = async (email) => {
        if (!email.trim()) {
            setError('Please enter an email address');
            return;
        }

        setLoading(true);
        setError('');
        setMessage('');

        try {
            const response = await fetch('/api/users/friend-request-by-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ email: email.trim() })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage(data.message || 'Friend request sent successfully!');
                setSearchEmail('');
                await loadFriendRequests();
            } else {
                setError(data.error || 'Failed to send friend request');
            }
        } catch (error) {
            console.error('Error sending friend request:', error);
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const acceptFriendRequest = async (requesterEmail) => {
        setLoading(true);
        try {
            // Find the request to get its ID from the friendRequests array
            const request = friendRequestsTo.find(req => req.from === requesterEmail);
            if (!request) {
                setError('Request not found');
                return;
            }

            const response = await fetch('/api/users/add-friend-direct', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ friendEmail: requesterEmail })
            });

            if (response.ok) {
                await loadFriends();
                await loadFriendRequests();
                setMessage('Friend request accepted!');
            } else {
                const data = await response.json();
                setError(data.error || 'Failed to accept friend request');
            }
        } catch (error) {
            console.error('Error accepting friend request:', error);
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const rejectFriendRequest = async (requesterEmail) => {
        console.log('[DEBUG] Rejecting friend request from:', requesterEmail);
        setLoading(true);
        try {
            const response = await fetch('/api/users/reject-friend-request', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ requesterEmail })
            });

            console.log('[DEBUG] Response status:', response.status);
            console.log('[DEBUG] Response ok:', response.ok);

            if (response.ok) {
                await loadFriends();
                await loadFriendRequests();
                setMessage('Friend request rejected');
            } else {
                const data = await response.json();
                console.error('[ERROR] Response data:', data);
                setError(data.error || 'Failed to reject friend request');
            }
        } catch (error) {
            console.error('Error rejecting friend request:', error);
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const cancelFriendRequest = async (recipientEmail) => {
        setLoading(true);
        try {
            const response = await fetch('/api/users/cancel-friend-request', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ recipientEmail })
            });

            if (response.ok) {
                await loadFriendRequests();
                setMessage('Friend request cancelled');
            } else {
                const data = await response.json();
                setError(data.error || 'Failed to cancel friend request');
            }
        } catch (error) {
            console.error('Error cancelling friend request:', error);
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const removeFriend = async (friendEmail) => {
        if (window.confirm('Are you sure you want to remove this friend?')) {
            setLoading(true);
            try {
                const response = await fetch('/api/users/remove-friend', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({ friendEmail })
                });

                if (response.ok) {
                    await loadFriends();
                    setMessage('Friend removed successfully');
                } else {
                    const data = await response.json();
                    setError(data.error || 'Failed to remove friend');
                }
            } catch (error) {
                console.error('Error removing friend:', error);
                setError('Network error. Please try again.');
            } finally {
                setLoading(false);
            }
        }
    };

    const tabs = [
        { id: 'friends', label: 'My Friends', icon: Users, count: friends.length },
        { id: 'discover', label: 'Discover', icon: Search, count: users.length },
        { id: 'requests-to', label: 'Requests To Me', icon: Mail, count: friendRequestsTo.length },
        { id: 'requests-from', label: 'My Requests', icon: Heart, count: friendRequestsFrom.length }
    ];

    const renderUserCard = (user, actions) => {
        // Safe fallback for avatar initial
        const getInitial = (user) => {
            if (user.name && user.name.length > 0) {
                return user.name.charAt(0).toUpperCase();
            }
            if (user.email && user.email.length > 0) {
                return user.email.charAt(0).toUpperCase();
            }
            return '?'; // Fallback if both are undefined or empty
        };

        return (
            <div key={user._id || user.email || Math.random()} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6">
                <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                        {getInitial(user)}
                    </div>
                    <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 text-lg">
                            {user.name || user.email}
                        </h3>
                        <p className="text-gray-600 text-sm mb-2">{user.email}</p>
                        {user.bio && (
                            <p className="text-gray-700 text-sm mb-3 line-clamp-2">{user.bio}</p>
                        )}
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span className="flex items-center space-x-1">
                                <Users className="w-4 h-4" />
                                <span>{user.friends?.length || 0} friends</span>
                            </span>
                            <span className="flex items-center space-x-1">
                                <Heart className="w-4 h-4" />
                                <span>{user.saved?.length || 0} books</span>
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-col space-y-2">
                        {actions}
                    </div>
                </div>
            </div>
        );
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'friends':
                return (
                    <div className="space-y-6">
                        {friends.length === 0 ? (
                            <div className="text-center py-12">
                                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-gray-600 mb-2">No friends yet</h3>
                                <p className="text-gray-500 mb-6">Start connecting with other book lovers!</p>
                                <button
                                    onClick={() => setActiveTab('discover')}
                                    className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                                >
                                    Discover Users
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {friends.filter(friend => friend && (friend._id || friend.email)).map(friend => renderUserCard(friend, (
                                    <>
                                        <Link
                                            to={`/profile/${friend.email}`}
                                            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-medium transition-colors text-center"
                                        >
                                            View Profile
                                        </Link>
                                        <button
                                            onClick={() => removeFriend(friend.email)}
                                            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
                                        >
                                            Remove Friend
                                        </button>
                                    </>
                                )))}
                            </div>
                        )}
                    </div>
                );

            case 'discover':
                return (
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Send Friend Request</h3>
                            <div className="flex space-x-3">
                                <input
                                    type="email"
                                    placeholder="Enter email address..."
                                    value={searchEmail}
                                    onChange={(e) => setSearchEmail(e.target.value)}
                                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                                    onKeyPress={(e) => e.key === 'Enter' && sendFriendRequest(searchEmail)}
                                />
                                <button
                                    onClick={() => sendFriendRequest(searchEmail)}
                                    disabled={loading || !searchEmail.trim()}
                                    className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                                >
                                    <UserPlus className="w-5 h-5" />
                                    <span>{loading ? 'Sending...' : 'Send Request'}</span>
                                </button>
                            </div>
                        </div>

                        {users.length === 0 ? (
                            <div className="text-center py-12">
                                <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-gray-600 mb-2">No users to discover</h3>
                                <p className="text-gray-500">All available users are already your friends!</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {users.filter(user => user && (user._id || user.email)).map(discoveryUser => {
                                    const hasPendingRequest = friendRequestsFrom.some(req => req.to === discoveryUser.email);

                                    return renderUserCard(discoveryUser, (
                                        <>
                                            <Link
                                                to={`/profile/${discoveryUser.email}`}
                                                className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-colors text-center"
                                            >
                                                View Profile
                                            </Link>
                                            {hasPendingRequest ? (
                                                <button
                                                    onClick={() => cancelFriendRequest(discoveryUser.email)}
                                                    className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-medium transition-colors"
                                                >
                                                    Cancel Request
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => sendFriendRequest(discoveryUser.email)}
                                                    className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
                                                >
                                                    Add Friend
                                                </button>
                                            )}
                                        </>
                                    ));
                                })}
                            </div>
                        )}
                    </div>
                );

            case 'requests-to':
                return (
                    <div className="space-y-6">
                        {friendRequestsTo.length === 0 ? (
                            <div className="text-center py-12">
                                <Mail className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-gray-600 mb-2">No friend requests</h3>
                                <p className="text-gray-500">You don't have any pending friend requests.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {friendRequestsTo.map((request, index) => {
                                    // Ensure request object exists and has required properties
                                    if (!request || !request.from) {
                                        return null;
                                    }

                                    // Create a user object from the request
                                    const requesterUser = {
                                        _id: request.from,
                                        email: request.from,
                                        name: request.fromName || '',
                                        friends: [],
                                        saved: []
                                    };

                                    return renderUserCard(requesterUser, (
                                        <>
                                            <button
                                                onClick={() => acceptFriendRequest(request.from)}
                                                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
                                            >
                                                <Check className="w-4 h-4" />
                                                <span>Accept</span>
                                            </button>
                                            <button
                                                onClick={() => rejectFriendRequest(request.from)}
                                                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
                                            >
                                                <X className="w-4 h-4" />
                                                <span>Reject</span>
                                            </button>
                                        </>
                                    ));
                                })}
                            </div>
                        )}
                    </div>
                );

            case 'requests-from':
                return (
                    <div className="space-y-6">
                        {friendRequestsFrom.length === 0 ? (
                            <div className="text-center py-12">
                                <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-gray-600 mb-2">No outgoing requests</h3>
                                <p className="text-gray-500">You haven't sent any friend requests yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {friendRequestsFrom.map((request, index) => {
                                    // Ensure request object exists and has required properties
                                    if (!request || !request.to) {
                                        return null;
                                    }

                                    // Create a user object from the request
                                    const recipientUser = {
                                        _id: request.to,
                                        email: request.to,
                                        name: request.toName || '',
                                        friends: [],
                                        saved: []
                                    };

                                    return renderUserCard(recipientUser, (
                                        <button
                                            onClick={() => cancelFriendRequest(request.to)}
                                            className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-medium transition-colors"
                                        >
                                            Cancel Request
                                        </button>
                                    ));
                                })}
                            </div>
                        )}
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-white py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-amber-900 mb-2">
                            Friends & Connections
                        </h1>
                        <p className="text-amber-700">
                            Connect with fellow book lovers and discover new reads
                        </p>
                    </div>
                    <button
                        onClick={() => {
                            loadFriends();
                            loadUsers();
                            loadFriendRequests();
                        }}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium transition-colors"
                    >
                        Update
                    </button>
                </div>

                {/* Messages */}
                {message && (
                    <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                        {message}
                    </div>
                )}
                {error && (
                    <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                        {error}
                    </div>
                )}

                {/* Tabs */}
                <div className="mb-8">
                    <div className="flex flex-wrap space-x-1 bg-amber-100 p-1 rounded-2xl">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => {
                                        setActiveTab(tab.id);
                                        setMessage('');
                                        setError('');
                                    }}
                                    className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${activeTab === tab.id
                                        ? 'bg-white text-amber-800 shadow-lg'
                                        : 'text-amber-700 hover:bg-amber-200'
                                        }`}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span>{tab.label}</span>
                                    {tab.count > 0 && (
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${activeTab === tab.id
                                            ? 'bg-amber-500 text-white'
                                            : 'bg-amber-500 text-white'
                                            }`}>
                                            {tab.count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Tab Content */}
                <div className="space-y-6">
                    {renderTabContent()}
                </div>
            </div>
        </div>
    );
};

export default Friends;
