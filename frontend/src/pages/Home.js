// Home page for non-authenticated users
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    const [showLearnMore, setShowLearnMore] = useState(false);

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-amber-50">
            {/* Hero Section */}
            <section className="text-center py-20">
                <div className="max-w-4xl mx-auto px-4">
                    {/* Main heading */}
                    <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-6 leading-tight">
                        Master Book Discovery
                        <br />
                        <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
                            with Bookcovery
                        </span>
                    </h1>

                    <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
                        Discover your next favorite book with our ML-powered recommendation system.
                        Connect with friends, track your reading, and get personalized suggestions.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
                        <Link
                            to="/register"
                            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-8 py-3 rounded-lg font-medium text-lg shadow-lg transition-all duration-200"
                        >
                            Get Started
                        </Link>
                        <button
                            onClick={() => setShowLearnMore(!showLearnMore)}
                            className="bg-white border-2 border-blue-500 text-blue-500 hover:bg-blue-50 px-8 py-3 rounded-lg font-medium text-lg shadow-lg transition-all duration-200"
                        >
                            Learn More
                        </button>
                    </div>

                    {/* Learn More Section */}
                    {showLearnMore && (
                        <div className="mb-16 text-left max-w-4xl mx-auto">
                            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
                                <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
                                    🧠 How Our Recommendation Algorithm Works
                                </h2>

                                <div className="grid md:grid-cols-2 gap-8">
                                    <div className="space-y-6">
                                        <div className="flex items-start space-x-4">
                                            <div className="flex-shrink-0 w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                                                1
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg text-gray-800 mb-2">User Taste Analysis (60%)</h3>
                                                <p className="text-gray-600">
                                                    We analyze your saved books and reviews to understand your reading preferences.
                                                    Our AI uses category matching and rating patterns to predict what you'll love.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start space-x-4">
                                            <div className="flex-shrink-0 w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                                                2
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg text-gray-800 mb-2">Friend Suggestions (25%)</h3>
                                                <p className="text-gray-600">
                                                    Connect with friends and get book recommendations from your network.
                                                    Books suggested by multiple friends get higher priority in your feed.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="flex items-start space-x-4">
                                            <div className="flex-shrink-0 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                                                3
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg text-gray-800 mb-2">Community Popularity (10%)</h3>
                                                <p className="text-gray-600">
                                                    We factor in what's trending in the community. Books with more saves
                                                    get a slight boost to help you discover what others are loving.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start space-x-4">
                                            <div className="flex-shrink-0 w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold">
                                                4
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg text-gray-800 mb-2">Quality Rating (5%)</h3>
                                                <p className="text-gray-600">
                                                    Higher-rated books get a small preference boost to ensure quality recommendations.
                                                    We balance discovery of new books with proven favorites.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                                    <h3 className="font-bold text-lg text-gray-800 mb-3 flex items-center">
                                        <span className="mr-2">🐍</span>
                                        Powered by Python Machine Learning
                                    </h3>
                                    <p className="text-gray-700">
                                        Our recommendation engine uses FastAPI and NumPy for lightning-fast calculations.
                                        The system processes category vectors using cosine similarity, friend network analysis,
                                        and intelligent fallbacks to deliver personalized results in milliseconds.
                                    </p>
                                </div>

                                <div className="text-center mt-8">
                                    <Link
                                        to="/login"
                                        className="inline-flex items-center bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-6 py-3 rounded-lg font-medium shadow-lg transition-all duration-200"
                                    >
                                        Try It Now
                                        <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                        </svg>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Stats Section */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-4xl mx-auto">
                        <div className="text-center">
                            <div className="text-4xl md:text-5xl font-bold text-blue-500 mb-2">40+</div>
                            <div className="text-gray-600 text-lg">Curated Books</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl md:text-5xl font-bold text-amber-500 mb-2">15+</div>
                            <div className="text-gray-600 text-lg">Genre Categories</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl md:text-5xl font-bold text-green-500 mb-2">7</div>
                            <div className="text-gray-600 text-lg">Demo Users</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl md:text-5xl font-bold text-purple-500 mb-2">ML</div>
                            <div className="text-gray-600 text-lg">Powered</div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
