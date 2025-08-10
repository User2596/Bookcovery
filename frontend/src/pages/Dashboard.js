// Dashboard page - main page for logged in users
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RecommendationGrid from '../components/RecommendationGrid';
import { getRecommendations, saveBook } from '../utils/api';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [recommendations, setRecommendations] = useState([]);
    const [friendSuggestions, setFriendSuggestions] = useState([]);
    const [savedBooks, setSavedBooks] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [userStats, setUserStats] = useState({
        booksSaved: 0,
        reviews: 0,
        friends: 0
    });

    const fetchUserStats = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/users/me', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const userData = await response.json();
                setUserStats({
                    booksSaved: userData.saved?.length || 0,
                    reviews: userData.reviews?.length || 0,
                    friends: userData.friends?.length || 0
                });

                // Track which books are saved
                const savedBookIds = new Set(userData.saved?.map(book => book.bookid) || []);
                setSavedBooks(savedBookIds);
            }
        } catch (error) {
            console.error('Error fetching user stats:', error);
        }
    };

    const fetchSuggestions = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/users/me', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const userData = await response.json();

                // Collect all suggested books from all friends
                const allSuggestedBooks = [];
                (userData.friends || []).forEach(friend => {
                    (friend.suggestedBooks || []).forEach(book => {
                        allSuggestedBooks.push({
                            ...book,
                            suggestedBy: friend.name || friend.email,
                            suggestedByEmail: friend.email
                        });
                    });
                });

                // Group books by bookid and count suggestions
                const groupedSuggestions = {};
                allSuggestedBooks.forEach(book => {
                    if (!groupedSuggestions[book.bookid]) {
                        groupedSuggestions[book.bookid] = {
                            ...book,
                            suggestedBy: [book.suggestedBy],
                            count: 1
                        };
                    } else {
                        // Add to the list of people who suggested this book
                        if (!groupedSuggestions[book.bookid].suggestedBy.includes(book.suggestedBy)) {
                            groupedSuggestions[book.bookid].suggestedBy.push(book.suggestedBy);
                            groupedSuggestions[book.bookid].count++;
                        }
                    }
                });

                // Convert back to array format
                const uniqueSuggestions = Object.values(groupedSuggestions);
                setFriendSuggestions(uniqueSuggestions);
            }
        } catch (error) {
            console.error('Error fetching suggestions:', error);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);

                // Fetch user stats
                await fetchUserStats();

                // Fetch friend suggestions
                await fetchSuggestions();

                // Get personalized recommendations
                const recData = await getRecommendations();
                setRecommendations(recData.recommendations || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            loadData();
        }
    }, [user]);

    const handleSaveBook = async (book) => {
        try {
            await saveBook(book.bookid, 'save');

            // Update local state immediately
            setSavedBooks(prev => new Set([...prev, book.bookid]));
            setUserStats(prev => ({ ...prev, booksSaved: prev.booksSaved + 1 }));

            // Update bookmark count in recommendations
            setRecommendations(prev => prev.map(b =>
                b.bookid === book.bookid ? {
                    ...b,
                    savesCount: (b.savesCount || 0) + 1
                } : b
            ));

            showToast('Book saved successfully! 📚', 'success');
        } catch (err) {
            showToast('Error saving book: ' + err.message, 'error');
        }
    };

    const handleRemoveBook = async (book) => {
        try {
            await saveBook(book.bookid, 'unsave');

            // Update local state immediately
            setSavedBooks(prev => {
                const newSet = new Set(prev);
                newSet.delete(book.bookid);
                return newSet;
            });
            setUserStats(prev => ({ ...prev, booksSaved: Math.max(0, prev.booksSaved - 1) }));

            // Update bookmark count in recommendations
            setRecommendations(prev => prev.map(b =>
                b.bookid === book.bookid ? {
                    ...b,
                    savesCount: Math.max((b.savesCount || 1) - 1, 0)
                } : b
            ));

            showToast('Book removed successfully! 🗑️', 'success');
        } catch (err) {
            showToast('Error removing book: ' + err.message, 'error');
        }
    };

    const handleViewBook = (book) => {
        navigate(`/book/${book.bookid}`);
    };

    const showToast = (message, type) => {
        // Simple toast implementation
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 z-50 p-4 rounded-lg text-white font-medium shadow-lg transition-all duration-300 ${type === 'success' ? 'bg-green-500' : 'bg-red-500'}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.remove();
        }, 3000);
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex justify-center items-center h-96">
                    <div className="flex flex-col items-center space-y-4">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-amber-500"></div>
                        <p className="text-amber-800 text-lg font-medium">Loading your personalized recommendations...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="backdrop-blur-xl bg-red-500 bg-opacity-10 rounded-2xl p-8 border border-red-400 border-opacity-30">
                    <div className="flex items-center space-x-3">
                        <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        <p className="text-red-700 text-lg font-medium">Error: {error}</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
                {/* Welcome Section with Search */}
                <div className="bg-gradient-to-r from-blue-500 to-teal-400 rounded-3xl p-8 text-white">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-4">
                            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                <span className="text-2xl">👤</span>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold">
                                    Welcome, {user?.name || user?.username || 'Reader'}! 👋
                                </h1>
                                <p className="text-blue-100">Welcome to your book discovery journey!</p>
                            </div>
                        </div>
                        <div className="text-[50px] flex items-center justify-center opacity-70">
                            📙
                        </div>
                    </div>
                </div>

                {/* Decoupled Stats */}
                <div className="grid grid-cols-3 gap-6 mb-8">
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200 hover:shadow-lg transition-shadow group">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                📚
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-gray-800">{userStats.booksSaved}</p>
                                <p className="text-gray-600 text-sm">Books Saved</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-6 border border-green-200 hover:shadow-lg transition-shadow group">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                ⭐
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-gray-800">{userStats.reviews}</p>
                                <p className="text-gray-600 text-sm">Reviews</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-2xl p-6 border border-amber-200 hover:shadow-lg transition-shadow group">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                👥
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-gray-800">{userStats.friends}</p>
                                <p className="text-gray-600 text-sm">Friends</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Friend Suggestions */}
                {friendSuggestions.length > 0 && (
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-3xl p-8 border border-purple-200 mb-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">
                                Suggested by Friends ({friendSuggestions.length})
                            </h2>
                            <span className="text-purple-600 text-sm font-medium">
                                New suggestions from your network
                            </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {/* Prioritize unsaved books in suggestions */}
                            {friendSuggestions
                                .sort((a, b) => {
                                    // Prioritize unsaved books first
                                    const aIsSaved = savedBooks.has(a.bookid);
                                    const bIsSaved = savedBooks.has(b.bookid);

                                    if (aIsSaved !== bIsSaved) {
                                        return aIsSaved - bIsSaved; // unsaved (false) comes before saved (true)
                                    }

                                    // Secondary sort by suggestion count
                                    return b.count - a.count;
                                })
                                .slice(0, 8) // Show up to 8 suggestions
                                .map((suggestion, index) => (
                                    <div key={`${suggestion.bookid}-${index}`} className="group relative backdrop-blur-xl bg-gradient-to-br from-white via-amber-50 to-amber-100 rounded-3xl overflow-hidden border border-amber-200 border-opacity-30 hover:border-amber-300 hover:border-opacity-50 transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/10 h-[520px] flex flex-col">
                                        {/* Clickable card content */}
                                        <div
                                            onClick={() => navigate(`/book/${suggestion.bookid}`)}
                                            className="cursor-pointer flex-1 flex flex-col"
                                        >
                                            {/* Book Cover */}
                                            <div className="relative overflow-hidden flex-shrink-0">
                                                <div className="transition-transform duration-300 group-hover:scale-105">
                                                    <img
                                                        src={suggestion.thumbnail || '/placeholder-book.png'}
                                                        alt={suggestion.name}
                                                        className="w-full h-64 object-cover"
                                                        onError={(e) => {
                                                            e.target.src = '/placeholder-book.png';
                                                        }}
                                                    />
                                                </div>

                                                {/* Suggestion Badge */}
                                                <div className="absolute top-4 left-4">
                                                    <span className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium shadow-lg">
                                                        Suggested
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Book Info - Fixed height container */}
                                            <div className="p-6 h-48 flex flex-col overflow-hidden">
                                                <h3 className="font-bold text-amber-900 mb-2 text-lg group-hover:text-amber-700 transition-colors duration-200 leading-tight min-h-[3.5rem] flex items-start cursor-pointer">
                                                    <span className="block overflow-hidden" title={suggestion.name} style={{
                                                        display: '-webkit-box',
                                                        WebkitLineClamp: 2,
                                                        WebkitBoxOrient: 'vertical',
                                                        wordBreak: 'break-word',
                                                        hyphens: 'auto'
                                                    }}>
                                                        {suggestion.name}
                                                    </span>
                                                </h3>

                                                {/* Author */}
                                                <p className="text-amber-700 text-sm mb-3 line-clamp-1">
                                                    by {suggestion.author || 'Various Authors'}
                                                </p>

                                                {/* Suggestion Info with overflow gradient */}
                                                <div className="relative flex-1">
                                                    <p className="text-sm text-purple-600 font-medium mb-1">
                                                        {suggestion.count > 1
                                                            ? `Suggested by ${suggestion.count} friends`
                                                            : `Suggested by ${suggestion.suggestedBy[0]}`
                                                        }
                                                    </p>
                                                    {suggestion.count > 1 && (
                                                        <p className="text-xs text-gray-500">
                                                            {suggestion.suggestedBy.slice(0, 2).join(', ')}
                                                            {suggestion.suggestedBy.length > 2 && ` +${suggestion.suggestedBy.length - 2} more`}
                                                        </p>
                                                    )}
                                                    {/* Grey gradient overlay */}
                                                    <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-amber-100 to-transparent pointer-events-none"></div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action button - Fixed at bottom */}
                                        <div className="px-6 pb-4 bg-gradient-to-br from-white to-amber-50 flex-shrink-0">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (savedBooks.has(suggestion.bookid)) {
                                                        handleRemoveBook({ bookid: suggestion.bookid, name: suggestion.name, thumbnail: suggestion.thumbnail });
                                                    } else {
                                                        handleSaveBook({ bookid: suggestion.bookid, name: suggestion.name, thumbnail: suggestion.thumbnail });
                                                    }
                                                }}
                                                className={`w-full py-2 px-4 rounded-lg transition-all duration-200 font-medium text-sm border-2 ${savedBooks.has(suggestion.bookid)
                                                    ? 'bg-white text-red-600 border-red-600 hover:bg-red-50'
                                                    : 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-center">
                                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                            d={savedBooks.has(suggestion.bookid)
                                                                ? "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" // trash for saved
                                                                : "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" // bookmark for unsaved
                                                            } />
                                                    </svg>
                                                    {savedBooks.has(suggestion.bookid) ? 'Remove' : 'Save'}
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                )}

                {/* Personalized Recommendations */}
                <div className="bg-white rounded-3xl p-8 border border-gray-200">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-800">Personalized for You</h2>
                        <button className="text-amber-600 hover:text-amber-700 font-medium transition-colors">
                            Refresh
                        </button>
                    </div>
                    <RecommendationGrid
                        items={recommendations}
                        onSave={handleSaveBook}
                        onRemove={handleRemoveBook}
                        onView={handleViewBook}
                        savedBooks={savedBooks}
                    />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
