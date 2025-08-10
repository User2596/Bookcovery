// Search Results page
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

const SearchResults = () => {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('saves'); // 'saves' or 'rating'
    const location = useLocation();
    const navigate = useNavigate();

    const queryParams = new URLSearchParams(location.search);
    const query = queryParams.get('q') || '';

    useEffect(() => {
        if (query) {
            searchBooks(query);
        } else {
            setResults([]);
            setLoading(false);
        }
    }, [query]);

    const searchBooks = async (searchQuery) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');

            // Fetch search results and user data in parallel
            const [searchResponse, userResponse] = await Promise.all([
                fetch(`http://localhost:5000/api/books/search?q=${encodeURIComponent(searchQuery)}&sort=${sortBy}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }),
                fetch(`http://localhost:5000/api/users/me`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                })
            ]);

            if (searchResponse.ok && userResponse.ok) {
                const searchData = await searchResponse.json();
                const userData = await userResponse.json();

                // Create a set of saved book IDs for faster lookup
                const savedBookIds = new Set((userData.saved || []).map(book => book.bookid));

                // Mark books as saved if they are in user's saved list
                const resultsWithSavedStatus = searchData.map(book => ({
                    ...book,
                    isSaved: savedBookIds.has(book.bookid)
                }));

                console.log('Search results with saved status:', resultsWithSavedStatus);
                setResults(resultsWithSavedStatus);
            } else {
                console.error('Search or user data response not ok');
                setResults([]);
            }
        } catch (error) {
            console.error('Search error:', error);
            setResults([]);
        }
        setLoading(false);
    };

    useEffect(() => {
        if (query) {
            searchBooks(query);
        }
    }, [sortBy]);

    const handleSortChange = (newSortBy) => {
        setSortBy(newSortBy);
    };

    const handleSaveBook = async (book) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/books/${book.bookid || book._id}/saves`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    action: 'save'
                })
            });

            if (response.ok) {
                // Update the book's saved status and bookmark count in the results
                setResults(prev => prev.map(b =>
                    b._id === book._id ? {
                        ...b,
                        isSaved: true,
                        saveCount: (b.saveCount || 0) + 1
                    } : b
                ));
                console.log('Book saved successfully');
            } else {
                console.error('Failed to save book:', response.status, response.statusText);
            }
        } catch (error) {
            console.error('Save error:', error);
        }
    };

    const handleRemoveBook = async (book) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/books/${book.bookid || book._id}/saves`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    action: 'unsave'
                })
            });

            if (response.ok) {
                // Update the book's saved status and bookmark count in the results
                setResults(prev => prev.map(b =>
                    b._id === book._id ? {
                        ...b,
                        isSaved: false,
                        saveCount: Math.max((b.saveCount || 1) - 1, 0)
                    } : b
                ));
                console.log('Book removed successfully');
            } else {
                console.error('Failed to remove book:', response.status, response.statusText);
            }
        } catch (error) {
            console.error('Remove error:', error);
        }
    };

    return (
        <div className="min-h-screen bg-white pt-20">
            <div className="max-w-6xl mx-auto px-4">
                {/* Search Header */}
                <div className="mb-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800 mb-2">
                                Search Results
                            </h1>
                            {query && (
                                <p className="text-gray-600">
                                    Showing results for "<span className="font-medium">{query}</span>"
                                    {results.length > 0 && ` (${results.length} books found)`}
                                </p>
                            )}
                        </div>

                        {/* Filter Options */}
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-600">Sort by:</span>
                            <div className="flex bg-white rounded-lg border border-gray-300 overflow-hidden">
                                <button
                                    onClick={() => handleSortChange('saves')}
                                    className={`px-4 py-2 text-sm font-medium transition-colors ${sortBy === 'saves'
                                        ? 'bg-blue-500 text-white'
                                        : 'bg-white text-gray-700 hover:bg-gray-50'
                                        }`}
                                >
                                    Most Saved
                                </button>
                                <button
                                    onClick={() => handleSortChange('rating')}
                                    className={`px-4 py-2 text-sm font-medium transition-colors border-l border-gray-300 ${sortBy === 'rating'
                                        ? 'bg-blue-500 text-white'
                                        : 'bg-white text-gray-700 hover:bg-gray-50'
                                        }`}
                                >
                                    Highest Rated
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Searching...</p>
                    </div>
                )}

                {/* No Query */}
                {!loading && !query && (
                    <div className="text-center py-12">
                        <p className="text-gray-600">Enter a search term to find books</p>
                    </div>
                )}

                {/* No Results */}
                {!loading && query && results.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-600">No books found matching "{query}"</p>
                    </div>
                )}

                {/* Search Results */}
                {!loading && results.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {results.map((book) => (
                            <div key={book._id} className="group relative backdrop-blur-xl bg-gradient-to-br from-white via-amber-50 to-amber-100 rounded-3xl overflow-hidden border border-amber-200 border-opacity-30 hover:border-amber-300 hover:border-opacity-50 transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/10 h-[520px] flex flex-col">
                                {/* Clickable card content */}
                                <Link to={`/book/${book.bookid || book._id}`} className="block flex-1 flex flex-col">
                                    {/* Book Cover */}
                                    <div className="relative overflow-hidden flex-shrink-0">
                                        <div className="transition-transform duration-300 group-hover:scale-105">
                                            <img
                                                src={book.thumbnail || '/api/placeholder/200/300'}
                                                alt={book.title || book.name}
                                                className="w-full h-64 object-cover"
                                                onError={(e) => {
                                                    e.target.src = '/api/placeholder/200/300';
                                                }}
                                            />
                                        </div>

                                        {/* Saved indicator */}
                                        {book.isSaved && (
                                            <div className="absolute top-4 right-4">
                                                <div className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                                                    Saved
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Book Info - Fixed height container */}
                                    <div className="p-6 h-48 flex flex-col overflow-hidden">
                                        <h3 className="font-bold text-amber-900 mb-2 text-lg group-hover:text-amber-700 transition-colors duration-200 line-clamp-2">
                                            {book.title || book.name}
                                        </h3>

                                        <p className="text-amber-700 text-sm mb-2 line-clamp-1">
                                            {book.author ? `by ${book.author}` : 'by Various Authors'}
                                        </p>

                                        {/* Book Stats with overflow gradient */}
                                        <div className="relative flex-1">
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center space-x-3 text-sm">
                                                    {book.avgRating && (
                                                        <div className="flex items-center">
                                                            <span className="text-yellow-500">★</span>
                                                            <span className="ml-1 text-amber-700">{book.avgRating.toFixed(1)}</span>
                                                        </div>
                                                    )}
                                                    <div className="flex items-center">
                                                        <span className="text-amber-500">📚</span>
                                                        <span className="ml-1 text-amber-700">
                                                            {book.saveCount || 0}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* Grey gradient overlay */}
                                            <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-amber-100 to-transparent pointer-events-none"></div>
                                        </div>
                                    </div>
                                </Link>

                                {/* Action Button - Fixed at bottom */}
                                <div className="px-6 pb-4 bg-gradient-to-br from-white to-amber-50 flex-shrink-0">
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            book.isSaved ? handleRemoveBook(book) : handleSaveBook(book);
                                        }}
                                        className={`w-full py-2 px-4 rounded-xl font-medium text-sm transition-colors border-2 ${book.isSaved
                                            ? 'bg-white text-red-600 border-red-300 hover:bg-red-50'
                                            : 'bg-white text-amber-600 border-amber-300 hover:bg-amber-50'
                                            }`}
                                    >
                                        <div className="flex items-center justify-center">
                                            <svg className="w-4 h-4 mr-2" fill={book.isSaved ? "none" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                    d={book.isSaved
                                                        ? "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                        : "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"} />
                                            </svg>
                                            {book.isSaved ? 'Remove' : 'Save Book'}
                                        </div>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchResults;
