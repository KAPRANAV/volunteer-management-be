const axios = require('axios');

// Test Google Auth endpoint
const testGoogleAuth = async () => {
    console.log('Testing Google Authentication Endpoint...\n');

    // Test 1: Check if server is running
    try {
        const response = await axios.get('http://localhost:5000/');
        console.log('✅ Server is running:', response.data);
    } catch (error) {
        console.log('❌ Server is NOT running');
        console.error(error.message);
        return;
    }

    // Test 2: Test Google auth endpoint with dummy token (will fail but shows if endpoint exists)
    try {
        const response = await axios.post('http://localhost:5000/api/auth/google', {
            token: 'dummy_token_for_testing'
        });
        console.log('Response:', response.data);
    } catch (error) {
        if (error.response) {
            console.log('\n📍 Google Auth Endpoint Status:', error.response.status);
            console.log('📍 Error Message:', error.response.data.message);

            if (error.response.status === 400) {
                console.log('\n✅ Endpoint is working (400 = invalid token, which is expected)');
                console.log('⚠️  The error message suggests:');
                console.log('   - MongoDB might not be connected');
                console.log('   - Or Google token verification is failing');
            }
        } else {
            console.log('❌ Cannot reach endpoint:', error.message);
        }
    }
};

testGoogleAuth();
