const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const createAdmin = async () => {
    const email = 'pranav@gmail.com';
    const password = '1234';
    const name = 'Pranav (Admin)';

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const userExists = await User.findOne({ email });

        if (userExists) {
            console.log('Admin user already exists');
            userExists.password = password; // Update password to be hashed
            userExists.role = 'admin';
            await userExists.save();
            console.log('Admin password updated');
        } else {
            const user = await User.create({
                name,
                email,
                password,
                role: 'admin',
            });
            console.log('Admin user created');
        }

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

createAdmin();
