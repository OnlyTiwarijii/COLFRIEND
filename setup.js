#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up Colfriend...\n');

// Check if Node.js version is compatible
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 18) {
  console.error('❌ Node.js version 18 or higher is required. Current version:', nodeVersion);
  process.exit(1);
}

console.log('✅ Node.js version check passed:', nodeVersion);

// Create environment files if they don't exist
const backendEnvPath = path.join(__dirname, 'backend', '.env');
const frontendEnvPath = path.join(__dirname, 'frontend', '.env.local');

if (!fs.existsSync(backendEnvPath)) {
  console.log('📝 Creating backend environment file...');
  const backendEnvContent = `# Database
MONGODB_URI=mongodb://localhost:27017/colfriend

# JWT
JWT_SECRET=colfriend-super-secret-jwt-key-${Date.now()}
JWT_EXPIRE=7d

# Session
SESSION_SECRET=colfriend-session-secret-${Date.now()}

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Cloudinary (for file uploads) - Add your credentials
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# AI Services (optional)
OPENAI_API_KEY=your-openai-api-key
DIALOGFLOW_PROJECT_ID=your-dialogflow-project-id
`;
  fs.writeFileSync(backendEnvPath, backendEnvContent);
  console.log('✅ Backend .env file created');
} else {
  console.log('✅ Backend .env file already exists');
}

if (!fs.existsSync(frontendEnvPath)) {
  console.log('📝 Creating frontend environment file...');
  const frontendEnvContent = `NEXT_PUBLIC_API_URL=http://localhost:5000
`;
  fs.writeFileSync(frontendEnvPath, frontendEnvContent);
  console.log('✅ Frontend .env.local file created');
} else {
  console.log('✅ Frontend .env.local file already exists');
}

// Install dependencies
console.log('\n📦 Installing dependencies...');

try {
  console.log('Installing root dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  
  console.log('Installing frontend dependencies...');
  execSync('npm install', { stdio: 'inherit', cwd: path.join(__dirname, 'frontend') });
  
  console.log('Installing backend dependencies...');
  execSync('npm install', { stdio: 'inherit', cwd: path.join(__dirname, 'backend') });
  
  console.log('✅ All dependencies installed successfully');
} catch (error) {
  console.error('❌ Error installing dependencies:', error.message);
  process.exit(1);
}

// Create sample data script
const sampleDataScript = `const mongoose = require('mongoose');
const User = require('./models/User');
const College = require('./models/College');
require('dotenv').config();

const sampleColleges = [
  {
    name: 'Indian Institute of Technology Delhi',
    code: 'IITD',
    type: 'institute',
    category: 'central',
    location: {
      address: 'Hauz Khas, New Delhi',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110016',
      country: 'India'
    },
    contact: {
      phone: ['+91-11-2659-7135'],
      email: ['info@iitd.ac.in'],
      website: 'https://www.iitd.ac.in'
    },
    establishedYear: 1961,
    accreditation: [
      {
        body: 'NAAC',
        grade: 'A++',
        validUntil: new Date('2025-12-31')
      }
    ],
    courses: [
      {
        name: 'Computer Science and Engineering',
        level: 'undergraduate',
        duration: 4,
        fees: {
          annual: 250000,
          total: 1000000,
          currency: 'INR'
        },
        eligibility: {
          minMarks: 95,
          subjects: ['Mathematics', 'Physics', 'Chemistry'],
          entranceExams: ['JEE Advanced']
        },
        seats: {
          total: 120,
          general: 60,
          reserved: 60
        }
      }
    ],
    departments: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Chemical'],
    rankings: [
      {
        body: 'NIRF',
        rank: 2,
        year: 2023,
        category: 'Engineering'
      }
    ],
    rating: {
      overall: 4.8,
      academics: 4.9,
      infrastructure: 4.7,
      placement: 4.9,
      faculty: 4.8
    },
    placement: {
      averagePackage: 2500000,
      highestPackage: 5000000,
      placementPercentage: 95,
      topRecruiters: ['Google', 'Microsoft', 'Amazon', 'Apple', 'Meta'],
      lastYearStats: {
        year: 2023,
        totalOffers: 800,
        averagePackage: 2500000,
        highestPackage: 5000000
      }
    },
    facilities: [
      { name: 'Library', description: 'Central library with extensive collection', available: true },
      { name: 'Hostel', description: 'On-campus accommodation', available: true },
      { name: 'Sports Complex', description: 'Modern sports facilities', available: true }
    ],
    admission: {
      process: 'JEE Advanced followed by JoSAA counseling',
      importantDates: [
        { event: 'JEE Advanced Registration', date: new Date('2024-04-01') },
        { event: 'JEE Advanced Exam', date: new Date('2024-05-26') }
      ],
      applicationFee: 2000,
      entranceExams: ['JEE Advanced'],
      cutoff: [
        { course: 'Computer Science and Engineering', year: 2023, category: 'General', marks: 95 }
      ]
    },
    stats: {
      totalStudents: 8000,
      totalFaculty: 500,
      studentFacultyRatio: 16,
      campusSize: 320,
      libraryBooks: 500000,
      computerLabs: 50
    },
    isVerified: true
  }
];

async function createSampleData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/colfriend');
    console.log('Connected to MongoDB');

    // Create sample colleges
    await College.deleteMany({});
    await College.insertMany(sampleColleges);
    console.log('Sample colleges created');

    console.log('Sample data created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error creating sample data:', error);
    process.exit(1);
  }
}

createSampleData();
`;

fs.writeFileSync(path.join(__dirname, 'backend', 'createSampleData.js'), sampleDataScript);

console.log('\n🎉 Setup completed successfully!');
console.log('\n📋 Next steps:');
console.log('1. Make sure MongoDB is running (mongod or MongoDB Atlas)');
console.log('2. Update the .env files with your actual credentials');
console.log('3. Run the application: npm run dev');
console.log('4. (Optional) Create sample data: cd backend && node createSampleData.js');
console.log('\n🌐 Access the application:');
console.log('- Frontend: http://localhost:3000');
console.log('- Backend API: http://localhost:5000');
console.log('\n📚 Check README.md for detailed documentation');
console.log('\nHappy coding! 🚀');
