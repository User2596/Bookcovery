import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import RatingListItem from '../components/RatingListItem';

const ReviewedBooks = () => {
    const [reviewedBooks, setReviewedBooks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReviewedBooks();
    }, []);

    const fetchReviewedBooks = async () => {
        try {
            const response = await fetch('/api/users/me', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                const userData = await response.json();

                // Get book details for each reviewed book
                const reviewedBooksWithDetails = await Promise.all(
                    (userData.reviews || []).map(async (review) => {
                        try {
                            const bookResponse = await fetch(`/api/books/${review.bookid}`, {
                                headers: {
                                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                                }
                            });
                            if (bookResponse.ok) {
                                const bookData = await bookResponse.json();
                                return {
                                    ...bookData,
                                    userRating: review.rating,
                                    userReview: review.review,
                                    reviewDate: review.createdAt
                                };
                            }
                        } catch (error) {
                            console.error('Error fetching book details:', error);
                        }
                        return null;
                    })
                );

                setReviewedBooks(reviewedBooksWithDetails.filter(book => book !== null));
            }
        } catch (error) {
            console.error('Error fetching reviewed books:', error);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-amber-900 mb-2">
                        My Reviews
                    </h1>
                    <p className="text-gray-600">
                        Books you've reviewed and rated
                    </p>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading your reviewed books...</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && reviewedBooks.length === 0 && (
                    <div className="text-center py-12">
                        <div className="mb-4">
                            <span className="text-6xl">⭐</span>
                        </div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-2">
                            No reviews yet
                        </h2>
                        <p className="text-gray-600 mb-6">
                            Start reviewing books to track your reading journey
                        </p>
                        <a
                            href="/dashboard"
                            className="inline-flex items-center px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
                        >
                            Explore Books
                        </a>
                    </div>
                )}

                {/* Reviewed Books List */}
                {!loading && reviewedBooks.length > 0 && (
                    <>
                        <div className="space-y-4">
                            {reviewedBooks.map(book => (
                                <RatingListItem
                                    key={book.bookid}
                                    book={book}
                                    userRating={book.userRating}
                                    userReview={book.userReview}
                                    reviewDate={book.reviewDate}
                                />
                            ))}
                        </div>

                        {/* Book Count */}
                        <div className="mt-8 text-center">
                            <p className="text-gray-600">
                                You have reviewed {reviewedBooks.length} book{reviewedBooks.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ReviewedBooks;
