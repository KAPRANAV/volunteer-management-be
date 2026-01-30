const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

const googleLogin = async (req, res) => {
    const { token } = req.body;
    console.log('🔍 Google login attempt received');
    console.log('🔍 Token received:', token ? 'Yes' : 'No');

    try {
        console.log('🔍 Verifying Google token...');
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        console.log('✅ Google token verified successfully');

        const { name, email, sub: googleId } = ticket.getPayload();
        console.log('🔍 User info from Google:', { name, email, googleId });

        console.log('🔍 Checking if user exists in database...');
        let user = await User.findOne({ email });

        if (user) {
            console.log('✅ Existing user found:', user.email);
            // User exists, check if googleId is linked, if not link it (optional, or just update)
            if (!user.googleId) {
                console.log('🔍 Linking Google ID to existing user...');
                user.googleId = googleId;
                await user.save();
                console.log('✅ Google ID linked');
            }
        } else {
            console.log('🔍 User not found. Creating new user...');
            // Create new user (default role is volunteer)
            user = await User.create({
                name,
                email,
                googleId,
                password: 'google_auth_user' // Dummy password, not used
            });
            console.log('✅ New user created successfully:', user.email);
        }

        console.log('✅ Login successful! Sending response...');
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } catch (error) {
        console.error('❌ Google authentication failed');
        console.error('❌ Error type:', error.name);
        console.error('❌ Error message:', error.message);
        console.error('❌ Full error:', error);
        res.status(400).json({ message: 'Google authentication failed' });
    }
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// Email/Password Login (Admin mainly)
const loginUser = async (req, res) => {
    const { email, password } = req.body;
    console.log(`Login attempt for: ${email}`); // Debug log

    try {
        const user = await User.findOne({ email });

        if (!user) {
            console.log('User not found'); // Debug log
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await user.matchPassword(password);
        console.log(`Password match: ${isMatch}`); // Debug log

        if (isMatch) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { googleLogin, loginUser, registerUser };
