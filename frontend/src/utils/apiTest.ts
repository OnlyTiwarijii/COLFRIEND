/**
 * Frontend API Integration Test
 * Tests the connection between frontend and Django backend
 */

import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// Configure axios for testing
const testAxios = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface TestResult {
  test: string;
  status: 'PASS' | 'FAIL';
  message: string;
  data?: any;
}

class APITester {
  private results: TestResult[] = [];

  private addResult(test: string, status: 'PASS' | 'FAIL', message: string, data?: any) {
    this.results.push({ test, status, message, data });
    console.log(`${status === 'PASS' ? '✅' : '❌'} ${test}: ${message}`);
  }

  async testConnection(): Promise<boolean> {
    try {
      // Test basic connectivity
      const response = await testAxios.get('/');
      this.addResult('Basic Connection', 'PASS', 'Backend is reachable');
      return true;
    } catch (error: any) {
      this.addResult('Basic Connection', 'FAIL', `Cannot reach backend: ${error.message}`);
      return false;
    }
  }

  async testAuthEndpoints(): Promise<boolean> {
    try {
      // Test registration endpoint
      const registerResponse = await testAxios.post('/auth/register/', {
        username: 'testuser',
        email: 'test@example.com',
        password: 'testpass123',
        password_confirm: 'testpass123',
        first_name: 'Test',
        last_name: 'User',
        role: 'student'
      });
      
      if (registerResponse.data.success) {
        this.addResult('User Registration', 'PASS', 'Registration endpoint working');
      } else {
        this.addResult('User Registration', 'FAIL', 'Registration failed: ' + registerResponse.data.message);
      }

      // Test login endpoint
      const loginResponse = await testAxios.post('/auth/login/', {
        email: 'test@example.com',
        password: 'testpass123'
      });

      if (loginResponse.data.success) {
        this.addResult('User Login', 'PASS', 'Login endpoint working');
        return loginResponse.data.tokens;
      } else {
        this.addResult('User Login', 'FAIL', 'Login failed: ' + loginResponse.data.message);
        return null;
      }
    } catch (error: any) {
      this.addResult('Auth Endpoints', 'FAIL', `Auth test failed: ${error.message}`);
      return null;
    }
  }

  async testPostsEndpoints(tokens: any): Promise<boolean> {
    try {
      // Set authorization header
      const authAxios = axios.create({
        baseURL: API_BASE_URL,
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokens.access}`,
        },
      });

      // Test posts list
      const postsResponse = await authAxios.get('/posts/');
      this.addResult('Posts List', 'PASS', `Found ${postsResponse.data.length || 0} posts`);

      // Test create post
      const createPostResponse = await authAxios.post('/posts/', {
        title: 'Test Post from Frontend',
        content: 'This is a test post created from the frontend integration test',
        post_type: 'text',
        category: 'general',
        visibility: 'public'
      });

      if (createPostResponse.data.success) {
        this.addResult('Create Post', 'PASS', 'Post created successfully');
        return true;
      } else {
        this.addResult('Create Post', 'FAIL', 'Post creation failed');
        return false;
      }
    } catch (error: any) {
      this.addResult('Posts Endpoints', 'FAIL', `Posts test failed: ${error.message}`);
      return false;
    }
  }

  async testCollegesEndpoints(): Promise<boolean> {
    try {
      const response = await testAxios.get('/colleges/');
      this.addResult('Colleges List', 'PASS', `Found ${response.data.length || 0} colleges`);
      return true;
    } catch (error: any) {
      this.addResult('Colleges Endpoints', 'FAIL', `Colleges test failed: ${error.message}`);
      return false;
    }
  }

  async testChatEndpoints(tokens: any): Promise<boolean> {
    try {
      const authAxios = axios.create({
        baseURL: API_BASE_URL,
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokens.access}`,
        },
      });

      // Test chat rooms
      const roomsResponse = await authAxios.get('/chat/rooms/');
      this.addResult('Chat Rooms', 'PASS', `Found ${roomsResponse.data.length || 0} chat rooms`);
      return true;
    } catch (error: any) {
      this.addResult('Chat Endpoints', 'FAIL', `Chat test failed: ${error.message}`);
      return false;
    }
  }

  async testAnonymousGroupsEndpoints(tokens: any): Promise<boolean> {
    try {
      const authAxios = axios.create({
        baseURL: API_BASE_URL,
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokens.access}`,
        },
      });

      // Test anonymous groups
      const groupsResponse = await authAxios.get('/posts/groups/');
      this.addResult('Anonymous Groups', 'PASS', `Found ${groupsResponse.data.length || 0} groups`);
      return true;
    } catch (error: any) {
      this.addResult('Anonymous Groups', 'FAIL', `Groups test failed: ${error.message}`);
      return false;
    }
  }

  async runAllTests(): Promise<boolean> {
    console.log('🚀 Starting Frontend-Backend Integration Tests...');
    console.log('=' * 60);

    // Test 1: Basic connection
    const connectionOk = await this.testConnection();
    if (!connectionOk) {
      console.log('\n❌ Cannot connect to backend. Please ensure Django server is running.');
      return false;
    }

    // Test 2: Authentication
    const tokens = await this.testAuthEndpoints();
    if (!tokens) {
      console.log('\n❌ Authentication tests failed.');
      return false;
    }

    // Test 3: Posts endpoints
    await this.testPostsEndpoints(tokens);

    // Test 4: Colleges endpoints
    await this.testCollegesEndpoints();

    // Test 5: Chat endpoints
    await this.testChatEndpoints(tokens);

    // Test 6: Anonymous groups endpoints
    await this.testAnonymousGroupsEndpoints(tokens);

    // Summary
    console.log('\n' + '=' * 60);
    console.log('📋 Test Results Summary:');
    
    const passed = this.results.filter(r => r.status === 'PASS').length;
    const failed = this.results.filter(r => r.status === 'FAIL').length;
    
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    
    if (failed === 0) {
      console.log('\n🎉 All tests passed! Frontend-Backend integration is working correctly.');
      return true;
    } else {
      console.log('\n⚠️  Some tests failed. Please check the errors above.');
      return false;
    }
  }

  getResults(): TestResult[] {
    return this.results;
  }
}

// Export for use in components
export const apiTester = new APITester();

// Function to run tests from browser console
export const runAPITests = async () => {
  return await apiTester.runAllTests();
};

// Make it available globally for browser console testing
if (typeof window !== 'undefined') {
  (window as any).runAPITests = runAPITests;
  (window as any).apiTester = apiTester;
}
