// Reviews page
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const Reviews = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        fetchUserReviews();
    }, []);

    const fetchUserReviews = async () => {
        try {
            const response = await fetch('/api/users/reviews', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setReviews(data.reviews || []);
            }
        } catch (error) {
            console.error('Error fetching reviews:', error);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-white pt-20">
            <div className="max-w-6xl mx-auto px-4">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">
                        Your Reviews
                    </h1>
                    <p className="text-gray-600">
                        Books you've reviewed and rated
                    </p>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading your reviews...</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && reviews.length === 0 && (
                    <div className="text-center py-12">
                        <div className="mb-4">
                            <span className="text-6xl">📝</span>
                        </div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-2">
                            No reviews yet
                        </h2>
                        <p className="text-gray-600 mb-6">
                            Start reading and reviewing books to share your thoughts
                        </p>
                        <a
                            href="/dashboard"
                            className="inline-flex items-center px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
                        >
                            Find Books to Review
                        </a>
                    </div>
                )}

                {/* Reviews List */}
                {!loading && reviews.length > 0 && (
                    <div className="space-y-6">
                        {reviews.map((review, index) => (
                            <div key={index} className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                                <div className="flex items-start space-x-4">
                                    <img
                                        src={review.thumbnail || '/api/placeholder/80/120'}
                                        alt={review.name}
                                        className="w-16 h-24 object-cover rounded"
                                        onError={(e) => {
                                            e.target.src = '/api/placeholder/80/120';
                                        }}
                                    />
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-800 mb-1">
                                            {review.name}
                                        </h3>

                                        {/* Rating */}
                                        <div className="flex items-center mb-3">
                                            {[...Array(5)].map((_, i) => (
                                                <span
                                                    key={i}
                                                    className={`text-lg ${i < review.rating ? 'text-yellow-500' : 'text-gray-300'
                                                        }`}
                                                >
                                                    ★
                                                </span>
                                            ))}
                                            <span className="ml-2 text-gray-600 text-sm">
                                                {review.rating}/5
                                            </span>
                                        </div>

                                        {/* Review Text */}
                                        <p className="text-gray-700 leading-relaxed">
                                            {review.review}
                                        </p>

                                        {/* Review Date */}
                                        {review.createdAt && (
                                            <p className="text-sm text-gray-500 mt-3">
                                                Reviewed on {new Date(review.createdAt).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Review Count */}
                {!loading && reviews.length > 0 && (
                    <div className="mt-8 text-center">
                        <p className="text-gray-600">
                            You have written {reviews.length} review{reviews.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reviews;
