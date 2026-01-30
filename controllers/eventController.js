const Event = require('../models/Event');
const User = require('../models/User');

// @desc    Get all events
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
    try {
        const { date, location, skills } = req.query;
        let query = { status: { $ne: 'cancelled' } }; // Show all except cancelled by default, or just open? User said "View available events". Usually status='open'.

        // However, "View upcoming & past events" implies we might need to see everything.
        // Let's stick to showing active events by default, but customizable.
        // Actually, user wants "Filter by Date, Location, Skills".

        if (date) {
            // Simple date match (ignoring time)
            const queryDate = new Date(date);
            const nextDay = new Date(date);
            nextDay.setDate(nextDay.getDate() + 1);
            query.date = { $gte: queryDate, $lt: nextDay };
        }

        if (location) {
            query.location = { $regex: location, $options: 'i' };
        }

        if (skills) {
            // skills can be comma separated
            const skillsArray = skills.split(',').map(s => s.trim());
            // Find events that Match ANY of the skills provided
            query.requiredSkills = { $in: skillsArray.map(s => new RegExp(s, 'i')) };
        }

        const events = await Event.find(query).sort({ date: 1 });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id).populate('createdBy', 'name email');

        if (event) {
            res.json(event);
        } else {
            res.status(404).json({ message: 'Event not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private/Admin
const createEvent = async (req, res) => {
    const { title, description, date, startTime, endTime, location, requiredSkills, slots } = req.body;

    try {
        const event = new Event({
            title,
            description,
            date,
            location,
            startTime,
            endTime,
            requiredSkills,
            slots,
            createdBy: req.user._id,
        });

        const createdEvent = await event.save();
        res.status(201).json(createdEvent);
    } catch (error) {
        res.status(400).json({ message: 'Invalid data', error: error.message });
    }
};

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private/Admin
const updateEvent = async (req, res) => {
    const { title, description, date, startTime, endTime, location, requiredSkills, slots, status } = req.body;

    try {
        const event = await Event.findById(req.params.id);

        if (event) {
            event.title = title || event.title;
            event.description = description || event.description;
            event.date = date || event.date;
            event.startTime = startTime || event.startTime;
            event.endTime = endTime || event.endTime;
            event.location = location || event.location;
            event.requiredSkills = requiredSkills || event.requiredSkills;
            event.slots = slots || event.slots;
            event.status = status || event.status;

            const updatedEvent = await event.save();
            res.json(updatedEvent);
        } else {
            res.status(404).json({ message: 'Event not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private/Admin
const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (event) {
            await event.deleteOne();
            res.json({ message: 'Event removed' });
        } else {
            res.status(404).json({ message: 'Event not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get event analytics (Admin)
// @route   GET /api/events/analytics
// @access  Private/Admin
const getEventAnalytics = async (req, res) => {
    // Placeholder for analytics logic
    res.json({ message: 'Analytics endpoint' });
}

module.exports = {
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    getEventAnalytics
};
