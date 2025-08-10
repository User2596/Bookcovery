// RecommendationGrid component - displays 12 unique recommendations in responsive grid
import React from 'react';
import PropTypes from 'prop-types';
import BookCard from './BookCard';

const RecommendationGrid = ({ items, onSave, onRemove, onView, savedBooks }) => {
    // Ensure items is an array before processing
    const itemsArray = Array.isArray(items) ? items : [];

    // Ensure exactly 12 unique items
    const uniqueItems = [];
    const seenIds = new Set();

    for (const item of itemsArray) {
        if (!seenIds.has(item.bookid) && uniqueItems.length < 12) {
            uniqueItems.push(item);
            seenIds.add(item.bookid);
        }
    }

    // Fill remaining slots with placeholder if needed
    while (uniqueItems.length < 12) {
        uniqueItems.push({
            bookid: `placeholder-${uniqueItems.length}`,
            name: 'Discover more books',
            description: 'Keep reading and rating books to get better recommendations',
            thumbnail: '/placeholder-book.png',
            avgRating: 0,
            savesCount: 0,
            categories: ['Coming Soon']
        });
    }

    if (uniqueItems.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="backdrop-blur-xl bg-white bg-opacity-5 rounded-2xl p-8 border border-white border-opacity-10">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    <h3 className="text-xl font-semibold text-white mb-2">No recommendations yet</h3>
                    <p className="text-gray-300">Start rating books and connecting with friends to get personalized recommendations!</p>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {uniqueItems.slice(0, 12).map((item, index) => (
                <BookCard
                    key={item.bookid}
                    book={item}
                    onSave={item.bookid.startsWith('placeholder-') ? null : onSave}
                    onRemove={item.bookid.startsWith('placeholder-') ? null : onRemove}
                    onView={item.bookid.startsWith('placeholder-') ? null : onView}
                    showActions={!item.bookid.startsWith('placeholder-')}
                    showSaveButton={!item.bookid.startsWith('placeholder-')}
                    isSaved={savedBooks?.has(item.bookid) || false}
                    isPlaceholder={item.bookid.startsWith('placeholder-')}
                />
            ))}
        </div>
    );
};

RecommendationGrid.propTypes = {
    items: PropTypes.arrayOf(PropTypes.object).isRequired,
    onSave: PropTypes.func,
    onRemove: PropTypes.func,
    onView: PropTypes.func,
    savedBooks: PropTypes.instanceOf(Set)
};

export default RecommendationGrid;
