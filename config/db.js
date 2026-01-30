const mongoose = require('mongoose');

const connectDB = async (retries = 5) => {
    while (retries > 0) {
        try {
            const conn = await mongoose.connect(process.env.MONGO_URI);
            console.log(`MongoDB Connected: ${conn.connection.host}`);
            return; // Successfully connected
        } catch (error) {
            console.error(`MongoDB Connection Error: ${error.message}`);
            retries -= 1;
            console.log(`Retries left: ${retries}`);
            if (retries > 0) {
                console.log('Retrying in 5 seconds...');
                await new Promise((res) => setTimeout(res, 5000));
            } else {
                console.error('❌ Maximum retries reached. Database features will be unavailable.');
                console.error('👉 Please check your MongoDB Atlas IP whitelist (see troubleshooting guide).');
            }
        }
    }
};

module.exports = connectDB;
