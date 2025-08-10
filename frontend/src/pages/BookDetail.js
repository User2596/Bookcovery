// BookDetail component for viewing book details
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BookDetail = () => {
    const { bookid } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSaved, setIsSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [newRating, setNewRating] = useState(0);
    const [newReview, setNewReview] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);
    const [existingReview, setExistingReview] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [friends, setFriends] = useState([]);
    const [selectedFriend, setSelectedFriend] = useState('');
    const [sharing, setSharing] = useState(false);

    useEffect(() => {
        fetchBook();
        checkIfSaved();
    }, [bookid]);

    const fetchBook = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/books/${bookid}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const bookData = await response.json();
                setBook(bookData);

                // Check if user already has a review for this book
                const userReview = bookData.ratings?.find(rating => rating.useremail === user?.email);
                if (userReview) {
                    setExistingReview(userReview);
                    setNewRating(userReview.rating);
                    setNewReview(userReview.review || '');
                } else {
                    setExistingReview(null);
                    setNewRating(0);
                    setNewReview('');
                }
            } else {
                setError('Book not found');
            }
        } catch (err) {
            setError('Failed to load book details');
            console.error('Error fetching book:', err);
        } finally {
            setLoading(false);
        }
    };

    const checkIfSaved = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/users/me`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const userData = await response.json();
                setIsSaved(userData.saved?.some(saved => saved.bookid === bookid) || false);
            }
        } catch (err) {
            console.error('Error checking saved status:', err);
        }
    };

    const handleSaveBook = async () => {
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/books/${bookid}/saves`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    action: isSaved ? 'unsave' : 'save'
                })
            });

            if (response.ok) {
                const data = await response.json();
                setIsSaved(!isSaved);
                // Update book's save count
                if (book) {
                    setBook({
                        ...book,
                        savesCount: data.savesCount
                    });
                }
            }
        } catch (error) {
            console.error('Save error:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (newRating === 0) return;

        setSubmittingReview(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/books/${bookid}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    rating: newRating,
                    review: newReview.trim() || null
                })
            });

            if (response.ok) {
                // Refresh book data to show new review
                fetchBook();
                setIsEditing(false);
            }
        } catch (error) {
            console.error('Review submission error:', error);
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleRemoveReview = async () => {
        if (!existingReview) return;

        if (!window.confirm('Are you sure you want to remove your review?')) return;

        setSubmittingReview(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/books/${bookid}/reviews`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                // Refresh book data
                fetchBook();
                setNewRating(0);
                setNewReview('');
                setExistingReview(null);
                setIsEditing(false);
            }
        } catch (error) {
            console.error('Review removal error:', error);
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleEditReview = () => {
        setIsEditing(true);
    };

    const handleCancelEdit = () => {
        if (existingReview) {
            setNewRating(existingReview.rating);
            setNewReview(existingReview.review || '');
        } else {
            setNewRating(0);
            setNewReview('');
        }
        setIsEditing(false);
    };

    const fetchFriends = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/users/me', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const userData = await response.json();
                // Handle different friend data formats
                const friendsList = userData.friends || [];
                // Extract friend emails for the dropdown (using email as the identifier)
                const friendsForDropdown = friendsList.map(friend =>
                    typeof friend === 'string' ? friend : friend.email
                ).filter(email => email); // Filter out any undefined emails
                setFriends(friendsForDropdown);
            }
        } catch (error) {
            console.error('Error fetching friends:', error);
        }
    };

    const handleShareBook = () => {
        setShowShareModal(true);
        fetchFriends();
    };

    const handleShareSubmit = async () => {
        if (!selectedFriend || sharing) return;

        setSharing(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/users/suggest-book', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    bookId: bookid,
                    friendEmail: selectedFriend,
                    bookDetails: {
                        thumbnail: book.thumbnail,
                        name: book.name,
                        author: book.author
                    }
                })
            });

            if (response.ok) {
                alert('Book suggested successfully!');
                setShowShareModal(false);
                setSelectedFriend('');
            } else {
                const error = await response.json();
                alert(error.error || 'Failed to suggest book');
            }
        } catch (error) {
            console.error('Error sharing book:', error);
            alert('Failed to suggest book');
        } finally {
            setSharing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white pt-20">
                <div className="max-w-4xl mx-auto px-4">
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading book details...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !book) {
        return (
            <div className="min-h-screen bg-white pt-20">
                <div className="max-w-4xl mx-auto px-4">
                    <div className="text-center py-12">
                        <p className="text-red-600 mb-4">{error || 'Book not found'}</p>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-2 rounded-lg hover:from-amber-600 hover:to-orange-600 transition-colors"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const averageRating = book.ratings && book.ratings.length > 0
        ? (book.ratings.reduce((sum, r) => sum + r.rating, 0) / book.ratings.length).toFixed(1)
        : 0;

    return (
        <div className="min-h-screen bg-white pt-20">
            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* Back Button */}
                <button
                    onClick={() => navigate(-1)}
                    className="mb-6 text-gray-600 hover:text-gray-900 flex items-center transition-colors"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back
                </button>

                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="md:flex">
                        {/* Book Cover */}
                        <div className="md:w-1/3 bg-gray-100 p-8 flex items-center justify-center">
                            <img
                                src={book.thumbnail || '/api/placeholder/300/400'}
                                alt={book.name}
                                className="max-w-full h-auto rounded-lg shadow-md"
                                style={{ maxHeight: '400px' }}
                                onError={(e) => {
                                    e.target.src = '/api/placeholder/300/400';
                                }}
                            />
                        </div>

                        {/* Book Details */}
                        <div className="md:w-2/3 p-8">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-800 mb-2">{book.name}</h1>
                                    <p className="text-xl text-gray-600 mb-4">by {book.author}</p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex space-x-3">
                                    {/* Save Button */}
                                    <button
                                        onClick={handleSaveBook}
                                        disabled={saving}
                                        className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors border-2 ${isSaved
                                            ? 'bg-gray-100 text-gray-600 border-gray-300'
                                            : 'bg-white text-amber-600 border-amber-300 hover:bg-amber-50'
                                            } ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        <svg className="w-5 h-5 mr-2" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                        </svg>
                                        {saving ? 'Saving...' : isSaved ? 'Saved' : 'Save Book'}
                                    </button>

                                    {/* Share Button */}
                                    <button
                                        onClick={handleShareBook}
                                        className="flex items-center px-4 py-2 rounded-lg font-medium transition-colors bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
                                    >
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                                        </svg>
                                        Suggest to Friend
                                    </button>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="flex items-center space-x-6 mb-6">
                                <div className="flex items-center">
                                    <span className="text-yellow-500 text-lg">★</span>
                                    <span className="ml-1 text-gray-700 font-medium">
                                        {averageRating > 0 ? averageRating : 'No ratings'}
                                    </span>
                                    {book.ratings?.length > 0 && (
                                        <span className="ml-1 text-gray-500 text-sm">({book.ratings.length} review{book.ratings.length !== 1 ? 's' : ''})</span>
                                    )}
                                </div>
                                <div className="flex items-center">
                                    <svg className="w-5 h-5 text-amber-500 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                    </svg>
                                    <span className="text-gray-700">{book.savesCount || 0} saves</span>
                                </div>
                            </div>

                            {/* Categories */}
                            {book.categories && book.categories.length > 0 && (
                                <div className="mb-6">
                                    <div className="flex flex-wrap gap-2">
                                        {book.categories.map((category, index) => (
                                            <span
                                                key={index}
                                                className="bg-amber-100 text-amber-800 text-sm px-3 py-1 rounded-full"
                                            >
                                                {category}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Description */}
                            {book.description && (
                                <div className="mb-8">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-3">Description</h3>
                                    <p className="text-gray-700 leading-relaxed">{book.description}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6">Reviews</h2>

                    {/* Add/Edit Review Form */}
                    <div className="bg-gray-50 rounded-xl p-6 mb-8">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-800">
                                {existingReview && !isEditing ? 'Your Review' : existingReview ? 'Edit Your Review' : 'Add Your Review'}
                            </h3>
                            {existingReview && !isEditing && (
                                <div className="flex space-x-2">
                                    <button
                                        onClick={handleEditReview}
                                        className="text-amber-600 hover:text-amber-700 text-sm font-medium transition-colors"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={handleRemoveReview}
                                        disabled={submittingReview}
                                        className="text-red-600 hover:text-red-700 text-sm font-medium transition-colors disabled:opacity-50"
                                    >
                                        Remove
                                    </button>
                                </div>
                            )}
                        </div>

                        {existingReview && !isEditing ? (
                            /* Display existing review */
                            <div className="space-y-3">
                                <div className="flex items-center space-x-1">
                                    <span className="text-sm font-medium text-gray-700">Rating:</span>
                                    <div className="flex space-x-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <span
                                                key={star}
                                                className={`text-lg ${star <= existingReview.rating ? 'text-yellow-500' : 'text-gray-300'}`}
                                            >
                                                ★
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                {existingReview.review && (
                                    <div>
                                        <span className="text-sm font-medium text-gray-700">Review:</span>
                                        <p className="text-gray-700 mt-1">{existingReview.review}</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            /* Edit/Add form */
                            <form onSubmit={handleReviewSubmit}>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                                    <div className="flex space-x-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => setNewRating(star)}
                                                className={`text-2xl ${star <= newRating ? 'text-yellow-500' : 'text-gray-300'
                                                    } hover:text-yellow-500 transition-colors`}
                                            >
                                                ★
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Review (Optional)</label>
                                    <textarea
                                        value={newReview}
                                        onChange={(e) => setNewReview(e.target.value)}
                                        rows={4}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                                        placeholder="Share your thoughts about this book..."
                                    />
                                </div>
                                <div className="flex space-x-3">
                                    <button
                                        type="submit"
                                        disabled={newRating === 0 || submittingReview}
                                        className="bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-2 rounded-lg hover:from-amber-600 hover:to-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {submittingReview ? 'Saving...' : (existingReview ? 'Update Review' : 'Submit Review')}
                                    </button>
                                    {isEditing && (
                                        <button
                                            type="button"
                                            onClick={handleCancelEdit}
                                            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>
                        )}
                    </div>

                    {/* Existing Reviews */}
                    {book.ratings && book.ratings.length > 0 ? (
                        <div className="space-y-6">
                            {book.ratings.map((rating, index) => (
                                <div key={index} className="border-b border-gray-200 pb-6 last:border-b-0">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center space-x-3">
                                            <Link
                                                to={`/user/${rating.useremail}`}
                                                className="w-10 h-10 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-white font-medium text-sm hover:from-amber-600 hover:to-amber-700 transition-all duration-200"
                                            >
                                                {rating.username.charAt(0).toUpperCase()}
                                            </Link>
                                            <div>
                                                <Link
                                                    to={`/user/${rating.useremail}`}
                                                    className="font-medium text-amber-900 hover:text-amber-700 transition-colors"
                                                >
                                                    {rating.username}
                                                </Link>
                                                <div className="flex items-center">
                                                    <div className="flex">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <span
                                                                key={star}
                                                                className={`text-sm ${star <= rating.rating ? 'text-amber-500' : 'text-gray-300'
                                                                    }`}
                                                            >
                                                                ★
                                                            </span>
                                                        ))}
                                                    </div>
                                                    <span className="ml-2 text-sm text-amber-600">
                                                        {new Date(rating.created || Date.now()).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {rating.review && (
                                        <p className="text-gray-700 mt-2 ml-13">{rating.review}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review this book!</p>
                    )}
                </div>
            </div>

            {/* Share Modal */}
            {showShareModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                        <h3 className="text-lg font-semibold mb-4">Suggest to Friend</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Choose a friend:
                                </label>
                                <select
                                    value={selectedFriend}
                                    onChange={(e) => setSelectedFriend(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select a friend...</option>
                                    {friends.map((friend) => (
                                        <option key={friend} value={friend}>
                                            {friend}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex space-x-3 mt-6">
                            <button
                                onClick={handleShareSubmit}
                                disabled={!selectedFriend || sharing}
                                className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 disabled:bg-gray-400 text-white px-4 py-2 rounded-md font-medium"
                            >
                                {sharing ? 'Suggesting...' : 'Suggest Book'}
                            </button>
                            <button
                                onClick={() => {
                                    setShowShareModal(false);
                                    setSelectedFriend('');
                                }}
                                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md font-medium"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookDetail;
