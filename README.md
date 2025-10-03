# Colfriend - Student Social Platform

A comprehensive student-focused social media and guidance platform that connects students with peers, provides educational content, and offers AI-powered college recommendations.

## 🎯 Features

### Core Features
- **Role-based Dashboards**: Separate interfaces for Students, Teachers, Influencers, and Admins
- **Real-time Chat**: Socket.io powered messaging system with group and direct chats
- **Educational Feed**: Content sharing platform for teachers and influencers
- **AI College Guidance**: Intelligent college recommendations based on marks, preferences, and location
- **Peer Network**: Connect with students from similar colleges and interests
- **Content Management**: Upload and organize educational materials (videos, PDFs, notes)

### User Roles
1. **Students**: Access feed, connect with peers, get AI guidance, chat with friends
2. **Teachers**: Upload educational content, interact with students, manage courses
3. **Influencers**: Share motivational content, career tips, educational videos
4. **Admins**: Manage users, moderate content, view analytics, verify accounts

## 🛠 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **TailwindCSS** - Utility-first CSS framework
- **shadcn/ui** - Modern UI components
- **Socket.io Client** - Real-time communication
- **React Hook Form** - Form handling
- **Zod** - Schema validation
- **Framer Motion** - Animations

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Cloudinary** - File upload and storage

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd colfriend
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install frontend dependencies
   cd frontend && npm install
   
   # Install backend dependencies
   cd ../backend && npm install
   ```

3. **Environment Setup**
   
   Create a `.env` file in the `backend` directory:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/colfriend
   
   # JWT
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRE=7d
   
   # Session
   SESSION_SECRET=your-session-secret-key-here
   
   # Server
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   
   # Cloudinary (for file uploads)
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```

   Create a `.env.local` file in the `frontend` directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```

4. **Database Setup**
   
   Make sure MongoDB is running locally or use MongoDB Atlas:
   ```bash
   # For local MongoDB
   mongod
   
   # Or use MongoDB Atlas connection string in MONGODB_URI
   ```

5. **Run the application**
   ```bash
   # From root directory - runs both frontend and backend
   npm run dev
   
   # Or run separately:
   # Backend
   cd backend && npm run dev
   
   # Frontend
   cd frontend && npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Health Check: http://localhost:5000/api/health

## 📁 Project Structure

```
colfriend/
├── frontend/                 # Next.js frontend application
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   ├── components/      # React components
│   │   ├── contexts/        # React contexts
│   │   ├── lib/            # Utility functions
│   │   └── types/          # TypeScript types
│   ├── public/             # Static assets
│   └── package.json
├── backend/                 # Node.js backend application
│   ├── models/             # Mongoose models
│   ├── routes/             # Express routes
│   ├── middleware/         # Custom middleware
│   ├── server.js           # Main server file
│   └── package.json
├── package.json            # Root package.json
└── README.md
```

## 🔧 Development

### Available Scripts

**Root level:**
- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build the frontend for production
- `npm run start` - Start the production build
- `npm run install:all` - Install dependencies for all packages

**Frontend:**
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

**Backend:**
- `npm run dev` - Start with nodemon
- `npm start` - Start production server

### Database Models

1. **User** - User accounts with role-based information
2. **Post** - Educational content and posts
3. **College** - College information and reviews
4. **Chat** - Chat rooms and messages

### API Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/password` - Update password

#### Users
- `GET /api/users` - Get all users (Admin)
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/search/peers` - Search peers (Students)
- `PUT /api/users/:id` - Update user
- `POST /api/users/:id/friend` - Add/remove friend
- `POST /api/users/:id/follow` - Follow/unfollow user

#### Posts
- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create post (Teachers/Influencers)
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like/unlike post
- `POST /api/posts/:id/comments` - Add comment
- `POST /api/posts/:id/save` - Save/unsave post

#### Colleges
- `GET /api/colleges` - Get all colleges
- `GET /api/colleges/:id` - Get single college
- `POST /api/colleges` - Create college (Admin)
- `POST /api/colleges/:id/reviews` - Add review
- `POST /api/colleges/recommendations` - Get AI recommendations

#### Chat
- `GET /api/chat` - Get user's chats
- `GET /api/chat/:id` - Get single chat
- `POST /api/chat/direct` - Create direct chat
- `POST /api/chat/group` - Create group chat
- `POST /api/chat/:id/messages` - Send message

#### AI
- `POST /api/ai/recommendations` - Get college recommendations
- `POST /api/ai/career-guidance` - Get career guidance
- `POST /api/ai/chat` - Chat with AI assistant

#### Admin
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/users` - Manage users
- `GET /api/admin/posts` - Manage posts
- `PUT /api/admin/users/:id/verify` - Verify user
- `PUT /api/admin/posts/:id/approve` - Approve post

## 🎨 UI/UX Features

- **Responsive Design**: Mobile-first approach with TailwindCSS
- **Modern Components**: shadcn/ui component library
- **Dark/Light Mode**: Theme switching capability
- **Real-time Updates**: Socket.io for live notifications
- **Smooth Animations**: Framer Motion for enhanced UX
- **Accessibility**: WCAG compliant components

## 🔐 Security Features

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcryptjs for password security
- **Input Validation**: Express-validator for request validation
- **Rate Limiting**: Prevent API abuse
- **CORS Configuration**: Secure cross-origin requests
- **Helmet.js**: Security headers
- **Role-based Access**: Granular permission system

## 📱 Mobile Responsiveness

The platform is fully responsive and optimized for:
- **Mobile Phones** (320px - 768px)
- **Tablets** (768px - 1024px)
- **Desktop** (1024px+)

## 🚀 Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Backend (Railway/Heroku)
1. Connect your GitHub repository
2. Set environment variables
3. Deploy with automatic builds

### Database (MongoDB Atlas)
1. Create a MongoDB Atlas cluster
2. Get connection string
3. Update MONGODB_URI in environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@colfriend.com or join our Discord community.

## 🗺 Roadmap

- [ ] Video calling integration
- [ ] Advanced AI chatbot with GPT integration
- [ ] Mobile app (React Native)
- [ ] Payment integration for premium features
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Integration with learning management systems

---

**Built with ❤️ for students by the Colfriend team**
