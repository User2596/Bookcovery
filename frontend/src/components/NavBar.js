// NavBar component
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PropTypes from 'prop-types';

const NavBar = ({ onSearch }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchTerm, setSearchTerm] = useState('');
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleSearch = (e) => {
        e.preventDefault();
        if (onSearch) {
            onSearch(searchTerm);
        } else {
            navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="backdrop-blur-lg bg-white bg-opacity-10 border-b border-white border-opacity-20 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to={user ? "/dashboard" : "/"} className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">📚</span>
                        </div>
                        <span className="text-white text-xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
                            Bookcovery
                        </span>
                    </Link>

                    {/* Search Bar - Desktop */}
                    {user && (
                        <div className="hidden md:flex flex-1 max-w-lg mx-8">
                            <form onSubmit={handleSearch} className="w-full">
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Search books, authors, genres..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full px-4 py-2 pl-10 bg-white bg-opacity-20 backdrop-blur-lg border border-white border-opacity-30 rounded-full text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
                                    />
                                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                                        <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                    </div>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-6">
                        {user ? (
                            <>
                                <Link
                                    to="/dashboard"
                                    className={`font-medium transition-all duration-200 px-3 py-2 rounded-lg ${location.pathname === '/dashboard'
                                            ? 'text-orange-400 bg-orange-400 bg-opacity-10 hover:text-amber-400 hover:bg-amber-400 hover:bg-opacity-10'
                                            : 'text-gray-400 hover:text-white hover:bg-white hover:bg-opacity-10'
                                        }`}
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    to="/reviews"
                                    className={`font-medium transition-all duration-200 px-3 py-2 rounded-lg ${location.pathname === '/reviews' || location.pathname === '/reviewed'
                                            ? 'text-orange-400 bg-orange-400 bg-opacity-10 hover:text-amber-400 hover:bg-amber-400 hover:bg-opacity-10'
                                            : 'text-gray-400 hover:text-white hover:bg-white hover:bg-opacity-10'
                                        }`}
                                >
                                    My Reviews
                                </Link>
                                <Link
                                    to="/saves"
                                    className={`font-medium transition-all duration-200 px-3 py-2 rounded-lg ${location.pathname === '/saves' || location.pathname === '/saved'
                                            ? 'text-orange-400 bg-orange-400 bg-opacity-10 hover:text-amber-400 hover:bg-amber-400 hover:bg-opacity-10'
                                            : 'text-gray-400 hover:text-white hover:bg-white hover:bg-opacity-10'
                                        }`}
                                >
                                    Saved Books
                                </Link>
                                <Link
                                    to="/friends"
                                    className={`font-medium transition-all duration-200 px-3 py-2 rounded-lg ${location.pathname === '/friends'
                                            ? 'text-orange-400 bg-orange-400 bg-opacity-10 hover:text-amber-400 hover:bg-amber-400 hover:bg-opacity-10'
                                            : 'text-gray-400 hover:text-white hover:bg-white hover:bg-opacity-10'
                                        }`}
                                >
                                    Friends
                                </Link>
                                <div className="relative group">
                                    <button className="flex items-center space-x-2 text-white hover:text-purple-300 transition-colors duration-200">
                                        <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                            {user.username ? user.username[0].toUpperCase() : 'U'}
                                        </div>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                    <div className="absolute right-0 mt-2 w-48 bg-white bg-opacity-10 backdrop-blur-lg rounded-lg border border-white border-opacity-20 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                        <Link to="/profile" className="block px-4 py-2 text-white hover:bg-white hover:bg-opacity-10 rounded-t-lg transition-colors duration-200">
                                            Profile
                                        </Link>
                                        <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-white hover:bg-white hover:bg-opacity-10 rounded-b-lg transition-colors duration-200">
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/" className="text-white hover:text-purple-300 transition-colors duration-200 font-medium">
                                    Home
                                </Link>
                                <Link to="/login" className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-2 rounded-full font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105">
                                    Login
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="text-white hover:text-purple-300 focus:outline-none focus:text-purple-300 transition-colors duration-200"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {isMenuOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="md:hidden mt-4 pb-4">
                        {user && (
                            <form onSubmit={handleSearch} className="mb-4">
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Search books..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full px-4 py-2 pl-10 bg-white bg-opacity-20 backdrop-blur-lg border border-white border-opacity-30 rounded-full text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400"
                                    />
                                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                                        <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                    </div>
                                </div>
                            </form>
                        )}

                        <div className="space-y-3">
                            {user ? (
                                <>
                                    <Link
                                        to="/dashboard"
                                        className={`block font-medium transition-all duration-200 px-3 py-2 rounded-lg ${location.pathname === '/dashboard'
                                                ? 'text-orange-400 bg-orange-400 bg-opacity-10 hover:text-amber-400 hover:bg-amber-400 hover:bg-opacity-10'
                                                : 'text-gray-400 hover:text-white hover:bg-white hover:bg-opacity-10'
                                            }`}
                                    >
                                        Dashboard
                                    </Link>
                                    <Link
                                        to="/reviews"
                                        className={`block font-medium transition-all duration-200 px-3 py-2 rounded-lg ${location.pathname === '/reviews' || location.pathname === '/reviewed'
                                                ? 'text-orange-400 bg-orange-400 bg-opacity-10 hover:text-amber-400 hover:bg-amber-400 hover:bg-opacity-10'
                                                : 'text-gray-400 hover:text-white hover:bg-white hover:bg-opacity-10'
                                            }`}
                                    >
                                        My Reviews
                                    </Link>
                                    <Link
                                        to="/saves"
                                        className={`block font-medium transition-all duration-200 px-3 py-2 rounded-lg ${location.pathname === '/saves' || location.pathname === '/saved'
                                                ? 'text-orange-400 bg-orange-400 bg-opacity-10 hover:text-amber-400 hover:bg-amber-400 hover:bg-opacity-10'
                                                : 'text-gray-400 hover:text-white hover:bg-white hover:bg-opacity-10'
                                            }`}
                                    >
                                        Saved Books
                                    </Link>
                                    <Link
                                        to="/friends"
                                        className={`block font-medium transition-all duration-200 px-3 py-2 rounded-lg ${location.pathname === '/friends'
                                                ? 'text-orange-400 bg-orange-400 bg-opacity-10 hover:text-amber-400 hover:bg-amber-400 hover:bg-opacity-10'
                                                : 'text-gray-400 hover:text-white hover:bg-white hover:bg-opacity-10'
                                            }`}
                                    >
                                        Friends
                                    </Link>
                                    <Link to="/profile" className="block text-white hover:text-purple-300 transition-colors duration-200 font-medium">
                                        Profile
                                    </Link>
                                    <button onClick={handleLogout} className="block text-white hover:text-purple-300 transition-colors duration-200 font-medium">
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link to="/" className="block text-white hover:text-purple-300 transition-colors duration-200 font-medium">
                                        Home
                                    </Link>
                                    <Link to="/login" className="block bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-2 rounded-full font-medium text-center transition-all duration-200 shadow-lg hover:shadow-xl">
                                        Login
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

NavBar.propTypes = {
    onSearch: PropTypes.func
};

export default NavBar;
