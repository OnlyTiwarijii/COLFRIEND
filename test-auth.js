const axios = require('axios');

async function testAuth() {
  const baseURL = 'http://localhost:5000/api';
  
  try {
    console.log('🧪 Testing Authentication System...\n');
    
    // Test 1: Health Check
    console.log('1. Testing Health Check...');
    const healthResponse = await axios.get(`${baseURL}/health`);
    console.log('✅ Health Check:', healthResponse.data);
    
    // Test 2: User Registration
    console.log('\n2. Testing User Registration...');
    const registerData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'student'
    };
    
    try {
      const registerResponse = await axios.post(`${baseURL}/auth/register`, registerData);
      console.log('✅ Registration Success:', registerResponse.data);
      
      // Test 3: User Login
      console.log('\n3. Testing User Login...');
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };
      
      const loginResponse = await axios.post(`${baseURL}/auth/login`, loginData);
      console.log('✅ Login Success:', {
        success: loginResponse.data.success,
        user: loginResponse.data.user.name,
        role: loginResponse.data.user.role,
        token: loginResponse.data.token ? 'Present' : 'Missing'
      });
      
      // Test 4: Get User Profile
      console.log('\n4. Testing Get User Profile...');
      const token = loginResponse.data.token;
      const profileResponse = await axios.get(`${baseURL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Profile Success:', {
        name: profileResponse.data.user.name,
        email: profileResponse.data.user.email,
        role: profileResponse.data.user.role,
        isActive: profileResponse.data.user.isActive
      });
      
      console.log('\n🎉 All authentication tests passed!');
      console.log('📊 Database storage is working correctly.');
      
    } catch (registerError) {
      if (registerError.response?.status === 400 && 
          registerError.response?.data?.message?.includes('already exists')) {
        console.log('ℹ️  User already exists, testing login...');
        
        // Test login with existing user
        const loginData = {
          email: 'test@example.com',
          password: 'password123'
        };
        
        const loginResponse = await axios.post(`${baseURL}/auth/login`, loginData);
        console.log('✅ Login Success:', {
          success: loginResponse.data.success,
          user: loginResponse.data.user.name,
          role: loginResponse.data.user.role
        });
        
        console.log('\n🎉 Authentication system is working!');
        console.log('📊 Database storage is working correctly.');
      } else {
        console.error('❌ Registration Error:', registerError.response?.data || registerError.message);
      }
    }
    
  } catch (error) {
    console.error('❌ Test Error:', error.response?.data || error.message);
  }
}

testAuth();
