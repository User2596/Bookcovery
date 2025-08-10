// Login page
import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const redirectPath = location.state?.from?.pathname || '/dashboard';

    const demoUsers = [
        { email: 'mia@example.com', password: 'demo123', name: 'Mia (YA Fiction Enthusiast)' },
        { email: 'jack@example.com', password: 'demo123', name: 'Jack (Sci-Fi & Adventure)' },
        { email: 'adam@example.com', password: 'demo123', name: 'Adam (Classic Literature)' },
        { email: 'john@example.com', password: 'demo123', name: 'John (Mystery & Thriller)' },
        { email: 'tara@example.com', password: 'demo123', name: 'Tara (Contemporary Fiction)' },
        { email: 'selena@example.com', password: 'demo123', name: 'Selena (Romance & Fantasy)' },
        { email: 'henry@example.com', password: 'demo123', name: 'Henry (Non-Fiction)' }
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(email, password);

        setLoading(false);

        if (result.success) {
            navigate(redirectPath);
        } else {
            setError(result.error);
        }
    };

    const handleDemoLogin = async (demoUser) => {
        setEmail(demoUser.email);
        setPassword(demoUser.password);
        setError('');
        setLoading(true);

        const result = await login(demoUser.email, demoUser.password);

        setLoading(false);

        if (result.success) {
            navigate(redirectPath);
        } else {
            setError(result.error);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link to="/" className="flex justify-center items-center mb-4 hover:opacity-80 transition-opacity">
                        <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg flex items-center justify-center mr-3">
                            <span className="text-white text-xl">📚</span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800">Bookcovery</h2>
                    </Link>
                </div>

                {/* Main Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome back!</h2>
                        <p className="text-gray-600">Sign in to continue your book discovery journey</p>
                    </div>

                    {/* Demo User Buttons */}
                    <div className="mb-6">
                        <div className="grid grid-cols-1 gap-2">
                            {demoUsers.map((user, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleDemoLogin(user)}
                                    disabled={loading}
                                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium transition-all duration-200 text-sm disabled:opacity-50"
                                >
                                    {user.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                            <div className="flex items-center text-sm">
                                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path>
                                </svg>
                                {error}
                            </div>
                        </div>
                    )}

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-gray-700 text-sm font-medium mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
                                placeholder="test@example.com"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-gray-700 text-sm font-medium mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
                                placeholder="••••••••••"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white py-2 px-4 rounded-lg font-medium transition-all duration-200 disabled:opacity-50"
                        >
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    {/* Sign Up Link */}
                    <p className="mt-6 text-center text-gray-600 text-sm">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-amber-600 hover:text-amber-700 font-medium">
                            Sign up for free
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
