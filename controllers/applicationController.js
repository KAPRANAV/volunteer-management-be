const Application = require('../models/Application');
const Event = require('../models/Event');

// @desc    Apply for an event
// @route   POST /api/applications/:eventId
// @access  Private (Volunteer)
const applyForEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.eventId);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.filledSlots >= event.slots) {
            return res.status(400).json({ message: 'Event is full' });
        }

        const existingApplication = await Application.findOne({
            event: req.params.eventId,
            volunteer: req.user._id,
        });

        if (existingApplication) {
            return res.status(400).json({ message: 'You have already applied for this event' });
        }

        const application = await Application.create({
            event: req.params.eventId,
            volunteer: req.user._id,
        });

        // Increment filled slots
        event.filledSlots += 1;
        await event.save();

        res.status(201).json(application);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get my applications
// @route   GET /api/applications/my
// @access  Private
const getMyApplications = async (req, res) => {
    try {
        console.log(`Fetching applications for user: ${req.user._id}`);
        const applications = await Application.find({ volunteer: req.user._id }).populate('event');
        console.log(`Found ${applications.length} applications`);
        res.json(applications);
    } catch (error) {
        console.error('Error fetching my applications:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all applications (Admin)
// @route   GET /api/applications
// @access  Private/Admin
const getAllApplications = async (req, res) => {
    try {
        const applications = await Application.find({})
            .populate('volunteer', 'name email profile')
            .populate('event', 'title date');
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get applications for an event
// @route   GET /api/applications/event/:eventId
// @access  Private/Admin
const getEventApplications = async (req, res) => {
    try {
        const applications = await Application.find({ event: req.params.eventId }).populate('volunteer', 'name email profile');
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private/Admin
const updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const application = await Application.findById(req.params.id);

        if (application) {
            application.status = status;
            await application.save();
            res.json(application);
        } else {
            res.status(404).json({ message: 'Application not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Cancel application
// @route   DELETE /api/applications/:id
// @access  Private (Volunteer)
const cancelApplication = async (req, res) => {
    try {
        const application = await Application.findById(req.params.id);

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        // Check if user owns the application
        if (application.volunteer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Check if deadline passed? (Simplified: just check status or event date)
        const event = await Event.findById(application.event);
        if (event && new Date(event.date) < Date.now()) {
            return res.status(400).json({ message: 'Cannot cancel past events' });
        }

        await application.deleteOne();

        // Decrement filled slots
        if (event) {
            event.filledSlots = Math.max(0, event.filledSlots - 1);
            await event.save();
        }

        res.json({ message: 'Application cancelled' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = {
    applyForEvent,
    getMyApplications,
    getAllApplications,
    getEventApplications,
    updateApplicationStatus,
    cancelApplication
};
