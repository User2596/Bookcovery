// Auth controller for signup and login
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/user');

const signup = async (req, res) => {
    try {
        const { name, email, password, bio } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email and password are required' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const user = new User({ name, email, bio, passwordHash });
        await user.save();

        const token = jwt.sign({ userId: user._id }, config.jwtSecret, { expiresIn: config.jwtExpiry });

        // Return user without password
        const userResponse = {
            _id: user._id,
            name: user.name,
            email: user.email,
            bio: user.bio,
            created: user.created,
            friends: user.friends,
            reviews: user.reviews,
            saved: user.saved
        };

        res.status(201).json({ token, user: userResponse });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isValidPassword = await bcrypt.compare(password, user.passwordHash);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Update last logged in
        user.lastLoggedIn = new Date();
        await user.save();

        const token = jwt.sign({ userId: user._id }, config.jwtSecret, { expiresIn: config.jwtExpiry });

        // Return user without password
        const userResponse = {
            _id: user._id,
            name: user.name,
            email: user.email,
            bio: user.bio,
            created: user.created,
            lastLoggedIn: user.lastLoggedIn,
            friends: user.friends,
            reviews: user.reviews,
            saved: user.saved
        };

        res.json({ token, user: userResponse });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { signup, login };
