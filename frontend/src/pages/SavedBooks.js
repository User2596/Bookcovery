// Saved Books page
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import BookCard from '../components/BookCard';

const SavedBooks = () => {
    const [savedBooks, setSavedBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        fetchSavedBooks();
    }, []);

    const fetchSavedBooks = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/users/me', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setSavedBooks(data.saved || []);
            }
        } catch (error) {
            console.error('Error fetching saved books:', error);
        }
        setLoading(false);
    };

    const handleRemoveBook = async (book) => {
        // Optimistic update - remove immediately
        setSavedBooks(prev => prev.filter(savedBook => savedBook.bookid !== book.bookid));

        try {
            const response = await fetch(`http://localhost:5000/api/books/${book.bookid}/saves`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: 'unsave'
                })
            });

            if (!response.ok) {
                // If API call failed, add the book back
                setSavedBooks(prev => [...prev, book]);
                console.error('Error removing book from server');
            }
        } catch (error) {
            // If API call failed, add the book back
            setSavedBooks(prev => [...prev, book]);
            console.error('Error removing book:', error);
        }
    };

    return (
        <div className="min-h-screen bg-white pt-20">
            <div className="max-w-6xl mx-auto px-4">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">
                        My Saved Books
                    </h1>
                    <p className="text-gray-600">
                        Books you've saved for later reading
                    </p>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading your saved books...</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && savedBooks.length === 0 && (
                    <div className="text-center py-12">
                        <div className="mb-4">
                            <svg className="w-16 h-16 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-2">
                            No saved books yet
                        </h2>
                        <p className="text-gray-600 mb-6">
                            Start saving books you want to read later
                        </p>
                        <a
                            href="/dashboard"
                            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all duration-200"
                        >
                            Explore Books
                        </a>
                    </div>
                )}

                {/* Saved Books Grid */}
                {!loading && savedBooks.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {savedBooks.map(book => (
                            <BookCard
                                key={book.bookid}
                                book={book}
                                showActions={true}
                                showSaveButton={false}
                                showRemoveButton={true}
                                onRemove={handleRemoveBook}
                                hideSaveCount={true}
                                hideRating={true}
                            />
                        ))}
                    </div>
                )}

                {/* Book Count */}
                {!loading && savedBooks.length > 0 && (
                    <div className="mt-8 text-center">
                        <p className="text-gray-600">
                            You have {savedBooks.length} book{savedBooks.length !== 1 ? 's' : ''} saved
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SavedBooks;
