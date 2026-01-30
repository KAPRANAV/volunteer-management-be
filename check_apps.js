const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Application = require('./models/Application');
const User = require('./models/User');
const Event = require('./models/Event');

dotenv.config();

const checkDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const appCount = await Application.countDocuments();
        console.log(`Total Applications: ${appCount}`);

        if (appCount > 0) {
            const apps = await Application.find({}).populate('volunteer').populate('event');
            console.log('Sample Application:', JSON.stringify(apps[0], null, 2));
        } else {
            console.log('No applications found in DB.');
        }

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

checkDB();
