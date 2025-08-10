// Main App component
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Profile from './pages/Profile';
import UserProfile from './pages/UserProfile';
import SavedBooks from './pages/SavedBooks';
import ReviewedBooks from './pages/ReviewedBooks';
import SearchResults from './pages/SearchResults';
import Reviews from './pages/Reviews';
import Friends from './pages/Friends';
import BookDetail from './pages/BookDetail';
import './App.css';

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="flex justify-center items-center h-screen">Loading...</div>;
    }

    return user ? children : <Navigate to="/login" />;
};

// Public Route wrapper (redirect to dashboard if logged in)
const PublicRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="flex justify-center items-center h-screen">Loading...</div>;
    }

    return user ? <Navigate to="/dashboard" /> : children;
};

function AppContent() {
    const { user } = useAuth();

    return (
        <Router>
            <div className="min-h-screen bg-gradient-to-br from-white via-amber-50 to-yellow-100">
                {/* Only show header on non-login/register pages */}
                <Routes>
                    <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                    <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
                    <Route path="/*" element={
                        <>
                            <Header />
                            <main>
                                <Routes>
                                    {/* Public routes */}
                                    <Route path="/" element={<PublicRoute><Home /></PublicRoute>} />

                                    {/* Protected routes */}
                                    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                                    <Route path="/profile/:email" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
                                    <Route path="/user/:email" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
                                    <Route path="/saved" element={<ProtectedRoute><SavedBooks /></ProtectedRoute>} />
                                    <Route path="/reviewed" element={<ProtectedRoute><ReviewedBooks /></ProtectedRoute>} />
                                    <Route path="/search" element={<ProtectedRoute><SearchResults /></ProtectedRoute>} />
                                    <Route path="/reviews" element={<ProtectedRoute><Reviews /></ProtectedRoute>} />
                                    <Route path="/friends" element={<ProtectedRoute><Friends /></ProtectedRoute>} />

                                    {/* Book detail route */}
                                    <Route path="/book/:bookid" element={<ProtectedRoute><BookDetail /></ProtectedRoute>} />

                                    {/* Catch all redirect */}
                                    <Route path="*" element={<Navigate to={user ? "/dashboard" : "/"} />} />
                                </Routes>
                            </main>
                        </>
                    } />
                </Routes>
            </div>
        </Router>
    );
}

function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

export default App;
