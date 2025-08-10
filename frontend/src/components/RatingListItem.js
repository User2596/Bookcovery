import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

const RatingListItem = ({ book, userRating, userReview, reviewDate }) => {
    const renderStars = (rating) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <span
                    key={i}
                    className={`text-base ${i <= rating ? 'text-amber-500' : 'text-gray-300'
                        }`}
                >
                    ★
                </span>
            );
        }
        return stars;
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 hover:border-amber-300 transition-all duration-200 p-4 hover:shadow-md">
            <div className="flex items-start space-x-4">
                {/* Book Cover Thumbnail */}
                <Link to={`/book/${book.bookid}`} className="flex-shrink-0">
                    <img
                        src={book.thumbnail || '/placeholder-book.png'}
                        alt={book.name}
                        className="w-16 h-20 object-cover rounded-lg shadow-sm hover:shadow-md transition-shadow"
                    />
                </Link>

                {/* Book Details and Review */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                        {/* Left side - Book title (bold) */}
                        <Link
                            to={`/book/${book.bookid}`}
                            className="text-lg font-bold text-gray-900 hover:text-amber-600 transition-colors line-clamp-2 flex-1"
                        >
                            {book.name}
                        </Link>

                        {/* Right side - Author (medium small) */}
                        {(book.authors && book.authors.length > 0) && (
                            <div className="text-sm font-medium text-gray-600 ml-4 flex-shrink-0">
                                {book.authors.join(', ')}
                            </div>
                        )}
                    </div>

                    {/* Rating and Date */}
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-gray-700">Your Rating:</span>
                            <div className="flex items-center">
                                {renderStars(userRating)}
                            </div>
                            <span className="text-sm text-gray-600">({userRating}/5)</span>
                        </div>
                        {reviewDate && (
                            <span className="text-xs text-gray-500">
                                {new Date(reviewDate).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                })}
                            </span>
                        )}
                    </div>

                    {/* Review Comment */}
                    {userReview && (
                        <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                            <span className="text-sm font-medium text-gray-700 block mb-1">Your Review:</span>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                {userReview}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

RatingListItem.propTypes = {
    book: PropTypes.shape({
        bookid: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
        thumbnail: PropTypes.string,
        authors: PropTypes.arrayOf(PropTypes.string)
    }).isRequired,
    userRating: PropTypes.number.isRequired,
    userReview: PropTypes.string,
    reviewDate: PropTypes.string
};

export default RatingListItem;
