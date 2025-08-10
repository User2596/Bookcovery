// Recommendation controller
const User = require('../models/user');
const Book = require('../models/book');
const axios = require('axios');

const getRecommendations = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Collect user categories from saved books and reviews for preference learning
        const savedBookIds = user.saved.map(s => s.bookid);
        const reviewedBookIds = user.reviews.map(r => r.bookid);

        // Get user's books for category preferences (both saved and reviewed)
        const userBookIds = [...savedBookIds, ...reviewedBookIds];
        const userBooks = await Book.find({ bookid: { $in: userBookIds } });
        const userCategories = [...new Set(userBooks.flatMap(book => book.categories))];

        // Collect friend suggestions
        const friendSuggestions = user.friends.flatMap(friend =>
            friend.suggestedBooks.map(book => ({ bookid: book.bookid, weight: 1.0 }))
        );

        // Get all candidate books (exclude ONLY saved books, not reviewed ones)
        const excludeBookIds = savedBookIds; // Only exclude saved books, allow reviewed books
        const candidates = await Book.find({ bookid: { $nin: excludeBookIds } }).limit(200);

        // Prepare data for Python service
        const requestData = {
            userEmail: user.email,
            userCategories,
            userSaved: user.saved.map(s => s.bookid),
            friendSuggestions,
            candidates: candidates.map(book => {
                const avgRating = book.ratings.length > 0
                    ? book.ratings.reduce((sum, r) => sum + r.rating, 0) / book.ratings.length
                    : 0;
                return {
                    bookid: book.bookid,
                    categories: book.categories,
                    savesCount: book.savesCount,
                    avgRating
                };
            }),
            limit: 12
        };

        try {
            // Call Python recommendation service
            const recommendationServiceUrl = process.env.RECOMMENDATION_SERVICE_URL || 'http://localhost:8000';
            const response = await axios.post(`${recommendationServiceUrl}/recommend`, requestData, {
                timeout: 5000,
                headers: { 'Content-Type': 'application/json' }
            });

            // Get recommended book details
            const recommendedBookIds = response.data.map(r => r.bookid);
            const recommendedBooks = await Book.find({ bookid: { $in: recommendedBookIds } });

            // Maintain order and add scores
            const recommendations = response.data.map(rec => {
                const book = recommendedBooks.find(b => b.bookid === rec.bookid);
                if (!book) return null;

                const avgRating = book.ratings.length > 0
                    ? book.ratings.reduce((sum, r) => sum + r.rating, 0) / book.ratings.length
                    : 0;

                return {
                    ...book.toObject(),
                    avgRating,
                    recommendationScore: rec.score
                };
            }).filter(Boolean);

            return res.json({
                recommendations,
                source: 'python-ml-service',
                userCategories,
                friendSuggestionsCount: friendSuggestions.length
            });

        } catch (pythonError) {
            console.warn('Python service unavailable, using FORCED personalized algorithm:', pythonError.message);

            // FORCED personalized algorithm - NO popularity bias
            const scoredBooks = candidates.map(book => {
                const avgRating = book.ratings.length > 0
                    ? book.ratings.reduce((sum, r) => sum + r.rating, 0) / book.ratings.length
                    : 3.5; // Default rating

                // STRONG category preference scoring
                const categoryMatches = book.categories.filter(cat => userCategories.includes(cat)).length;
                let categoryScore = 0;

                if (userCategories.length > 0) {
                    if (categoryMatches > 0) {
                        // HEAVILY reward category matches - this is the main personalization
                        categoryScore = 0.7 + (categoryMatches * 0.3); // 0.7-1.0 for matches
                    } else {
                        // Penalize non-matching categories
                        categoryScore = 0.1; // Very low for non-matches
                    }
                } else {
                    // New users get moderate random scores
                    categoryScore = 0.4 + (Math.random() * 0.3); // 0.4-0.7
                }

                // MAXIMUM friend suggestion scoring
                const friendSuggestionCount = friendSuggestions.filter(fs => fs.bookid === book.bookid).length;
                let friendScore = 0;
                if (friendSuggestionCount > 0) {
                    friendScore = 1.0; // Maximum score for ANY friend suggestion
                }

                // Rating score (moderate impact)
                const ratingScore = avgRating > 3.0 ? 0.6 + ((avgRating - 3) * 0.2) : 0.3; // 0.3-1.0

                // ANTI-popularity: Slightly favor less popular books for diversity
                const maxSaves = Math.max(1, ...candidates.map(c => c.savesCount));
                const antiPopularityScore = book.savesCount < (maxSaves * 0.5) ? 0.6 : 0.4; // Favor less popular

                // Unique book ID hash for consistent randomization per book
                const bookHash = book.bookid.split('').reduce((a, b) => {
                    a = ((a << 5) - a) + b.charCodeAt(0);
                    return a & a;
                }, 0);
                const consistentRandom = Math.abs(bookHash % 100) / 100; // 0-1 consistent per book

                // STRICT HIERARCHICAL SCORING:
                let finalScore;
                if (friendSuggestionCount > 0) {
                    // Friend suggestions get HIGHEST priority (8.0-10.0 range)
                    finalScore = 8.0 + (friendScore * 2.0);
                } else if (userCategories.length > 0 && categoryMatches > 0) {
                    // Category matches get HIGH priority (5.0-7.9 range)
                    finalScore = 5.0 + (categoryScore * 2.9);
                } else if (avgRating >= 4.0) {
                    // High-rated books get MEDIUM priority (3.0-4.9 range)
                    finalScore = 3.0 + (ratingScore * 1.9);
                } else {
                    // Everything else gets LOW priority (0.0-2.9 range)
                    finalScore = (ratingScore * 1.5) + (antiPopularityScore * 0.7) + (consistentRandom * 0.7);
                }

                return {
                    ...book.toObject(),
                    avgRating,
                    recommendationScore: finalScore,
                    categoryScore,
                    friendScore,
                    ratingScore,
                    antiPopularityScore,
                    categoryMatches,
                    friendSuggestionCount,
                    tier: friendSuggestionCount > 0 ? 'FRIEND' :
                        (userCategories.length > 0 && categoryMatches > 0) ? 'CATEGORY' :
                            avgRating >= 4.0 ? 'RATED' : 'DISCOVERY',
                    explanation: friendSuggestionCount > 0
                        ? `⭐ Suggested by ${friendSuggestionCount} friend${friendSuggestionCount > 1 ? 's' : ''}`
                        : categoryMatches > 0
                            ? `🎯 Matches ${categoryMatches} of your favorite categories`
                            : avgRating >= 4.0
                                ? `⚡ Highly rated (${avgRating.toFixed(1)}/5 stars)`
                                : `🔍 Discovery pick`
                };
            });

            // STRICT sorting by tier and score - NO POPULARITY FALLBACK
            const fallbackRecommendations = scoredBooks
                .sort((a, b) => {
                    // NEVER use saves count for sorting - pure algorithm scoring only
                    const scoreDiff = b.recommendationScore - a.recommendationScore;
                    if (Math.abs(scoreDiff) > 0.001) return scoreDiff;

                    // Tie-break by book ID for consistency
                    return a.bookid.localeCompare(b.bookid);
                })
                .slice(0, 12);

            // DETAILED debug to prove it's working
            console.log('\n🚀 FORCED PERSONALIZED ALGORITHM - ZERO POPULARITY BIAS:');
            console.log('User categories:', userCategories);
            console.log('Friend suggestions:', friendSuggestions.length);
            console.log('STRICT TIER SYSTEM RESULTS:');
            fallbackRecommendations.forEach((book, idx) => {
                console.log(`${idx + 1}. [${book.tier}] ${book.name}`);
                console.log(`   Score: ${book.recommendationScore.toFixed(2)} | Saves: ${book.savesCount} | Rating: ${book.avgRating.toFixed(1)}`);
                console.log(`   ${book.explanation}`);
                console.log(`   Components: Cat=${book.categoryScore.toFixed(2)}, Friend=${book.friendScore.toFixed(2)}, Rate=${book.ratingScore.toFixed(2)}`);
            });

            return res.json({
                recommendations: fallbackRecommendations,
                source: 'forced-personalized-algorithm',
                userCategories,
                friendSuggestionsCount: friendSuggestions.length
            });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getRecommendations };
