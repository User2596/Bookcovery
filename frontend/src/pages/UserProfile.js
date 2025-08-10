// User Profile page for viewing other users
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const UserProfile = () => {
    const { email } = useParams();
    const { user: currentUser } = useAuth();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isFriend, setIsFriend] = useState(false);
    const [friendRequestPending, setFriendRequestPending] = useState(false);
    const [lastSaves, setLastSaves] = useState([]);
    const [lastReviews, setLastReviews] = useState([]);

    useEffect(() => {
        fetchUserProfile();
        checkFriendshipStatus();
    }, [email]);

    const fetchUserProfile = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/users/profile/${email}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setUser(data.user);
                setLastSaves(data.lastSaves || []);
                setLastReviews(data.lastReviews || []);
            } else {
                setError('User not found');
            }
        } catch (err) {
            setError('Failed to load user profile');
        } finally {
            setLoading(false);
        }
    };

    const checkFriendshipStatus = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/users/me', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                const friend = data.friends?.find(f => f.email === email);
                const pendingRequest = data.friendRequests?.find(r =>
                    r.from === email && r.status === 'pending'
                );

                setIsFriend(!!friend);
                setFriendRequestPending(!!pendingRequest);
            }
        } catch (err) {
            console.error('Error checking friendship status:', err);
        }
    };

    const sendFriendRequest = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/users/friend-request-by-email', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });

            if (response.ok) {
                setFriendRequestPending(true);
                alert('Friend request sent successfully!');
            } else {
                const error = await response.json();
                alert(error.error || 'Failed to send friend request');
            }
        } catch (error) {
            console.error('Error sending friend request:', error);
            alert('Failed to send friend request');
        }
    };

    const removeFriend = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/users/remove-friend', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ friendEmail: email })
            });

            if (response.ok) {
                setIsFriend(false);
                alert('Friend removed successfully!');
            } else {
                const error = await response.json();
                alert(error.error || 'Failed to remove friend');
            }
        } catch (error) {
            console.error('Error removing friend:', error);
            alert('Failed to remove friend');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 pt-20">
                <div className="max-w-4xl mx-auto px-4 py-8">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto"></div>
                        <p className="text-amber-600 mt-4">Loading profile...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 pt-20">
                <div className="max-w-4xl mx-auto px-4 py-8">
                    <div className="text-center">
                        <div className="text-red-600 text-xl mb-4">{error || 'User not found'}</div>
                        <button
                            onClick={() => window.history.back()}
                            className="bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-2 rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all duration-200"
                        >
                            Go Back
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Don't show add friend button for own profile
    const isOwnProfile = currentUser?.email === email;

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 pt-20">
            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Profile Section */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
                            {/* Profile Header */}
                            <div className="flex items-center space-x-6 mb-6">
                                <div className="w-20 h-20 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                                    {user.name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || 'U'}
                                </div>
                                <div className="flex-1">
                                    <h1 className="text-2xl font-bold text-amber-900">{user.name || 'Anonymous User'}</h1>
                                    <p className="text-amber-700">{user.email}</p>
                                    <p className="text-amber-600 text-sm mt-1">
                                        Member since {new Date(user.created).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>

                            {/* Bio */}
                            {user.bio && (
                                <div className="mb-6">
                                    <h3 className="text-lg font-semibold text-amber-900 mb-2">About</h3>
                                    <p className="text-amber-700 leading-relaxed">{user.bio}</p>
                                </div>
                            )}

                            {/* Stats */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                <div className="text-center p-4 bg-amber-50 rounded-lg">
                                    <div className="text-2xl font-bold text-amber-900">{user.saved?.length || 0}</div>
                                    <div className="text-sm text-amber-700">Books Saved</div>
                                </div>
                                <div className="text-center p-4 bg-amber-50 rounded-lg">
                                    <div className="text-2xl font-bold text-amber-900">{user.reviews?.length || 0}</div>
                                    <div className="text-sm text-amber-700">Reviews</div>
                                </div>
                                <div className="text-center p-4 bg-amber-50 rounded-lg">
                                    <div className="text-2xl font-bold text-amber-900">{user.friends?.length || 0}</div>
                                    <div className="text-sm text-amber-700">Friends</div>
                                </div>
                                <div className="text-center p-4 bg-amber-50 rounded-lg">
                                    <div className="text-2xl font-bold text-amber-900">
                                        {user.reviews?.length > 0 ?
                                            (user.reviews.reduce((sum, r) => sum + r.rating, 0) / user.reviews.length).toFixed(1) :
                                            'N/A'
                                        }
                                    </div>
                                    <div className="text-sm text-amber-700">Avg Rating</div>
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="space-y-6">
                            {/* Last Saves */}
                            {lastSaves.length > 0 && (
                                <div className="bg-white rounded-2xl shadow-lg p-6">
                                    <h3 className="text-xl font-semibold text-amber-900 mb-4">Recent Saves</h3>
                                    <div className="space-y-3">
                                        {lastSaves.map((save, index) => (
                                            <div key={index} className="flex items-center space-x-3 p-3 bg-amber-50 rounded-lg">
                                                <div className="w-12 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded flex items-center justify-center text-white text-xs">
                                                    📚
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-medium text-amber-900">{save.name}</h4>
                                                    <p className="text-sm text-amber-600">
                                                        Saved {new Date(save.savedAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Last Reviews */}
                            {lastReviews.length > 0 && (
                                <div className="bg-white rounded-2xl shadow-lg p-6">
                                    <h3 className="text-xl font-semibold text-amber-900 mb-4">Recent Reviews</h3>
                                    <div className="space-y-4">
                                        {lastReviews.map((review, index) => (
                                            <div key={index} className="p-4 bg-amber-50 rounded-lg">
                                                <div className="flex items-start justify-between mb-2">
                                                    <h4 className="font-medium text-amber-900">{review.name}</h4>
                                                    <div className="flex space-x-1">
                                                        {[...Array(5)].map((_, i) => (
                                                            <svg
                                                                key={i}
                                                                className={`w-4 h-4 ${i < review.rating ? 'text-amber-500' : 'text-gray-300'}`}
                                                                fill="currentColor"
                                                                viewBox="0 0 20 20"
                                                            >
                                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                            </svg>
                                                        ))}
                                                    </div>
                                                </div>
                                                {review.review && (
                                                    <p className="text-amber-700 text-sm mb-2">{review.review}</p>
                                                )}
                                                <p className="text-xs text-amber-600">
                                                    {new Date(review.created).toLocaleDateString()}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
                            <h3 className="text-lg font-semibold text-amber-900 mb-4">Actions</h3>

                            {!isOwnProfile && (
                                <div className="space-y-3">
                                    {isFriend ? (
                                        <button
                                            onClick={removeFriend}
                                            className="w-full py-2 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium"
                                        >
                                            Remove Friend
                                        </button>
                                    ) : friendRequestPending ? (
                                        <button
                                            disabled
                                            className="w-full py-2 px-4 bg-gray-400 text-white rounded-lg cursor-not-allowed font-medium"
                                        >
                                            Request Pending
                                        </button>
                                    ) : (
                                        <button
                                            onClick={sendFriendRequest}
                                            className="w-full py-2 px-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all duration-200 font-medium"
                                        >
                                            Add Friend
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Quick Stats */}
                            <div className="mt-6 pt-6 border-t border-amber-200">
                                <h4 className="font-medium text-amber-900 mb-3">Quick Stats</h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-amber-700">Books Saved:</span>
                                        <span className="text-amber-900 font-medium">{user.saved?.length || 0}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-amber-700">Reviews:</span>
                                        <span className="text-amber-900 font-medium">{user.reviews?.length || 0}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-amber-700">Friends:</span>
                                        <span className="text-amber-900 font-medium">{user.friends?.length || 0}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;
