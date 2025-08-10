// BookCard component
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

const BookCard = ({
    book,
    onSave,
    onRemove,
    onView,
    showActions = true,
    showSaveButton = true,
    showRemoveButton = false,
    isPlaceholder = false,
    isSaved = false,
    hideSaveCount = false,
    hideRating = false
}) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [localIsSaved, setLocalIsSaved] = useState(isSaved);
    const [isLoading, setIsLoading] = useState(false);

    // Update local state when parent prop changes
    React.useEffect(() => {
        setLocalIsSaved(isSaved);
    }, [isSaved]);

    const handleSaveToggle = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (isLoading) return;

        setIsLoading(true);
        const wasLocalIsSaved = localIsSaved;

        // Optimistic update
        setLocalIsSaved(!wasLocalIsSaved);

        try {
            if (wasLocalIsSaved) {
                await onRemove?.(book);
            } else {
                await onSave?.(book);
            }
        } catch (error) {
            // Revert on error
            setLocalIsSaved(wasLocalIsSaved);
            console.error('Error toggling save state:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;

        for (let i = 0; i < fullStars; i++) {
            stars.push(
                <svg key={i} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                </svg>
            );
        }

        if (hasHalfStar) {
            stars.push(
                <svg key="half" className="w-4 h-4 text-yellow-400" viewBox="0 0 20 20">
                    <defs>
                        <linearGradient id={`half-${book.bookid}`}>
                            <stop offset="50%" stopColor="currentColor" />
                            <stop offset="50%" stopColor="transparent" />
                        </linearGradient>
                    </defs>
                    <path fill={`url(#half-${book.bookid})`} d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                </svg>
            );
        }

        const remainingStars = 5 - Math.ceil(rating);
        for (let i = 0; i < remainingStars; i++) {
            stars.push(
                <svg key={`empty-${i}`} className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 20 20">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                </svg>
            );
        }

        return stars;
    };

    const avgRating = book.avgRating || (book.ratings && book.ratings.length > 0
        ? book.ratings.reduce((sum, r) => sum + r.rating, 0) / book.ratings.length
        : 0);

    if (isPlaceholder) {
        return (
            <div className="backdrop-blur-xl bg-gradient-to-br from-white to-amber-50 rounded-3xl p-6 border border-amber-200 border-opacity-30 text-center shadow-lg">
                <div className="w-full h-64 bg-gradient-to-br from-amber-100 to-amber-200 rounded-2xl mb-4 flex items-center justify-center">
                    <svg className="w-16 h-16 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                </div>
                <h3 className="font-bold text-amber-800 mb-2">{book.name}</h3>
                <p className="text-amber-700 text-sm">{book.description}</p>
            </div>
        );
    }

    return (
        <div
            className="group relative backdrop-blur-xl bg-gradient-to-br from-white via-amber-50 to-amber-100 rounded-3xl overflow-hidden border border-amber-200 border-opacity-30 hover:border-amber-300 hover:border-opacity-50 transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/10 h-[520px] flex flex-col"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Clickable card content */}
            <Link to={`/book/${book.bookid}`} className="block flex-1 flex flex-col">
                {/* Book Cover */}
                <div className="relative overflow-hidden flex-shrink-0">
                    <div className={`transition-transform duration-300 ${isHovered ? 'scale-105' : 'scale-100'}`}>
                        <img
                            src={book.thumbnail || '/placeholder-book.png'}
                            alt={book.name}
                            className={`w-full h-64 object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'
                                }`}
                            onLoad={() => setImageLoaded(true)}
                            onError={(e) => {
                                e.target.src = '/placeholder-book.png';
                                setImageLoaded(true);
                            }}
                        />
                        {!imageLoaded && (
                            <div className="absolute inset-0 bg-gradient-to-br from-amber-200 to-amber-300 animate-pulse flex items-center justify-center">
                                <svg className="w-12 h-12 text-amber-600 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                            </div>
                        )}
                    </div>

                    {/* Category Badge */}
                    {book.categories && book.categories.length > 0 && (
                        <div className="absolute top-4 left-4">
                            <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-medium shadow-lg">
                                {book.categories[0]}
                            </span>
                        </div>
                    )}

                    {/* Save Count Badge - Updated to show consistent bookmark count */}
                    {!hideSaveCount && (
                        <div className="absolute top-4 right-4">
                            <div className="bg-white bg-opacity-90 backdrop-blur-lg text-amber-800 px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 border border-amber-200">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                </svg>
                                <span>{book.saveCount || book.savesCount || 0}</span>
                            </div>
                        </div>
                    )}

                    {/* Saved Indicator */}
                    {localIsSaved && (
                        <div className="absolute top-4 left-4">
                            <div className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                                Saved
                            </div>
                        </div>
                    )}
                </div>

                {/* Book Info - Fixed height container */}
                <div className="p-6 h-48 flex flex-col overflow-hidden">
                    <h3 className="font-bold text-amber-900 mb-2 text-lg group-hover:text-amber-700 transition-colors duration-200 leading-tight min-h-[3.5rem] flex items-start">
                        <span className="block overflow-hidden" title={book.name} style={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            wordBreak: 'break-word',
                            hyphens: 'auto'
                        }}>
                            {book.name}
                        </span>
                    </h3>

                    {/* Authors */}
                    <p className="text-amber-700 text-sm mb-2 line-clamp-1">
                        {book.authors && book.authors.length > 0
                            ? `by ${book.authors.join(', ')}`
                            : book.author
                                ? `by ${book.author}`
                                : 'by Various Authors'
                        }
                    </p>

                    {/* Rating */}
                    {!hideRating && (
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                                <div className="flex space-x-1">
                                    {renderStars(avgRating)}
                                </div>
                                <span className="text-amber-700 text-sm font-medium">
                                    ({avgRating.toFixed(1)})
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Description with overflow gradient */}
                    {book.description && (
                        <div className="relative flex-1">
                            <p className="text-amber-700 text-sm leading-relaxed overflow-hidden">
                                {book.description}
                            </p>
                            {/* Grey gradient overlay for long descriptions */}
                            <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-amber-100 to-transparent pointer-events-none"></div>
                        </div>
                    )}
                </div>
            </Link>

            {/* Action buttons - Fixed at bottom */}
            {showActions && (showSaveButton || showRemoveButton) && (
                <div className="px-6 pb-4 bg-gradient-to-br from-white to-amber-50 flex-shrink-0">
                    <div className="flex space-x-2">
                        {showSaveButton && (
                            <button
                                onClick={handleSaveToggle}
                                disabled={isLoading}
                                className={`flex-1 py-2 px-4 rounded-lg transition-all duration-200 font-medium text-sm border-2 ${localIsSaved
                                    ? 'bg-white text-red-600 border-red-600 hover:bg-red-50'
                                    : 'bg-white text-amber-600 border-amber-600 hover:bg-amber-50'
                                    } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <div className="flex items-center justify-center">
                                    {isLoading ? (
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                                    ) : (
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                d={localIsSaved ? "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" : "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"} />
                                        </svg>
                                    )}
                                    {localIsSaved ? 'Remove' : 'Save'}
                                </div>
                            </button>
                        )}
                        {showRemoveButton && (
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onRemove && onRemove(book);
                                }}
                                className="flex-1 bg-white text-red-600 border-2 border-red-600 py-2 px-4 rounded-lg hover:bg-red-50 transition-all duration-200 font-medium text-sm"
                            >
                                <div className="flex items-center justify-center">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    Remove
                                </div>
                            </button>
                        )}
                    </div>
                </div>
            )}

            {showActions && !showSaveButton && !showRemoveButton && (
                <div className="px-6 pb-4 bg-gradient-to-br from-white to-amber-50">
                    <div className="flex space-x-2">
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onSave && onSave(book);
                            }}
                            className="w-full bg-white text-amber-600 border-2 border-amber-600 py-2 px-4 rounded-lg hover:bg-amber-50 transition-all duration-200 font-medium text-sm"
                        >
                            <div className="flex items-center justify-center">
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                </svg>
                                Save
                            </div>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

BookCard.propTypes = {
    book: PropTypes.shape({
        bookid: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
        description: PropTypes.string,
        thumbnail: PropTypes.string,
        avgRating: PropTypes.number,
        ratings: PropTypes.array,
        savesCount: PropTypes.number,
        categories: PropTypes.arrayOf(PropTypes.string),
        authors: PropTypes.arrayOf(PropTypes.string)
    }).isRequired,
    onSave: PropTypes.func,
    onRemove: PropTypes.func,
    onView: PropTypes.func,
    showActions: PropTypes.bool,
    showSaveButton: PropTypes.bool,
    showRemoveButton: PropTypes.bool,
    isPlaceholder: PropTypes.bool,
    isSaved: PropTypes.bool
};

export default BookCard;
