// API utility functions
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export const apiCall = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');

    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` })
        },
        ...options
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Request failed');
    }

    return response.json();
};

export const searchBooks = async (searchTerm = '', category = '', sort = 'name') => {
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    if (category) params.append('category', category);
    if (sort) params.append('sort', sort);

    return apiCall(`/api/books?${params.toString()}`);
};

export const getBook = async (bookid) => {
    return apiCall(`/api/books/${bookid}`);
};

export const saveBook = async (bookid, action) => {
    return apiCall(`/api/books/${bookid}/saves`, {
        method: 'PUT',
        body: JSON.stringify({ action })
    });
};

export const addReview = async (bookid, rating, review) => {
    return apiCall(`/api/books/${bookid}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating, review })
    });
};

export const getRecommendations = async () => {
    return apiCall('/api/recommendations');
};

export const addFriend = async (friendEmail) => {
    return apiCall('/api/users/me/friends', {
        method: 'POST',
        body: JSON.stringify({ friendEmail })
    });
};

export const suggestBook = async (friendEmail, bookid, thumbnail, name) => {
    return apiCall(`/api/users/${friendEmail}/friends/suggest`, {
        method: 'POST',
        body: JSON.stringify({ bookid, thumbnail, name })
    });
};

export const updateProfile = async (updates) => {
    return apiCall('/api/users/me', {
        method: 'PUT',
        body: JSON.stringify(updates)
    });
};
