const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const promoteUser = async () => {
    const email = process.argv[2];

    if (!email) {
        console.log('Please provide an email address. Usage: node promote_admin.js <email>');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const user = await User.findOne({ email });

        if (!user) {
            console.log(`User with email ${email} not found.`);
            process.exit(1);
        }

        user.role = 'admin';
        await user.save();

        console.log(`Success! User ${user.name} (${user.email}) is now an Admin.`);
        console.log('You can now login and access the Admin Dashboard.');
    } catch (error) {
        console.error(error);
    } finally {
        mongoose.disconnect();
    }
};

promoteUser();
