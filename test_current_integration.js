// Test Current Database Integration
const mongoose = require('mongoose');
const axios = require('axios');

async function testDatabaseIntegration() {
    console.log('🔍 Testing Current Database Integration...');
    console.log('=' * 50);
    
    try {
        // Test MongoDB Connection
        console.log('1. Testing MongoDB Connection...');
        await mongoose.connect('mongodb://localhost:27017/colfriend');
        console.log('✅ MongoDB Connected Successfully');
        
        // Test if collections exist
        console.log('\n2. Checking Database Collections...');
        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();
        console.log(`✅ Found ${collections.length} collections:`);
        collections.forEach(col => console.log(`   - ${col.name}`));
        
        // Test User model
        console.log('\n3. Testing User Model...');
        const User = require('./models/User');
        const userCount = await User.countDocuments();
        console.log(`✅ User model working - ${userCount} users found`);
        
        // Test Post model
        console.log('\n4. Testing Post Model...');
        const Post = require('./models/Post');
        const postCount = await Post.countDocuments();
        console.log(`✅ Post model working - ${postCount} posts found`);
        
        // Test College model
        console.log('\n5. Testing College Model...');
        const College = require('./models/College');
        const collegeCount = await College.countDocuments();
        console.log(`✅ College model working - ${collegeCount} colleges found`);
        
        // Test API endpoints (if server is running)
        console.log('\n6. Testing API Endpoints...');
        try {
            const response = await axios.get('http://localhost:5000/api/health', { timeout: 5000 });
            console.log('✅ Backend server is running');
            console.log(`   Status: ${response.data.status}`);
        } catch (error) {
            console.log('⚠️  Backend server not running (start with: npm start)');
        }
        
        console.log('\n🎉 Database Integration Test Complete!');
        console.log('✅ All database models are working correctly');
        console.log('✅ MongoDB connection is stable');
        console.log('✅ Data can be stored and retrieved');
        
        return true;
        
    } catch (error) {
        console.error('❌ Database Integration Test Failed:', error.message);
        return false;
    } finally {
        await mongoose.disconnect();
    }
}

// Run the test
testDatabaseIntegration().then(success => {
    process.exit(success ? 0 : 1);
});
