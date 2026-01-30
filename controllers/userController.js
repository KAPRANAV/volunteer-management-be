const User = require('../models/User');
const Application = require('../models/Application');

// @desc    Get all volunteers
// @route   GET /api/users/volunteers
// @access  Private/Admin
const getVolunteers = async (req, res) => {
    try {
        const volunteers = await User.find({ role: 'volunteer' }).select('-password');
        res.json(volunteers);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            user.name = req.body.name || user.name;
            user.profile.phone = req.body.phone || user.profile.phone;
            user.profile.bio = req.body.bio || user.profile.bio;
            user.profile.address = req.body.address || user.profile.address;
            user.profile.skills = req.body.skills ? req.body.skills.split(',').map(skill => skill.trim()) : user.profile.skills;
            user.profile.availability = req.body.availability ? req.body.availability.split(',').map(a => a.trim()) : user.profile.availability;

            if (req.body.password) {
                user.password = req.body.password;
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                profile: updatedUser.profile,
                token: req.token, // Client might need to update stored user data, but token remains valid
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            await user.deleteOne();
            // Also remove their applications?
            await Application.deleteMany({ volunteer: user._id });
            res.json({ message: 'User removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Deactivate user
// @route   PUT /api/users/:id/deactivate
// @access  Private/Admin
const toggleUserActivation = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            user.isActive = !user.isActive;
            await user.save();
            res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { getVolunteers, updateUserProfile, deleteUser, toggleUserActivation };
