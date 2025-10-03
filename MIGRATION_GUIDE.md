# 🚀 COLFRIEND Migration Guide: Node.js → Django

This guide will help you migrate from the Node.js/Express backend to Django REST Framework.

## 📋 Migration Overview

### What's Been Migrated

✅ **Complete Django Backend Structure**
- Django project setup with proper configuration
- 5 Django apps: authentication, posts, chat, colleges, users
- Comprehensive models with relationships
- REST API endpoints with serializers
- WebSocket support with Django Channels
- JWT authentication system
- File upload handling
- Real-time chat functionality

✅ **Frontend Updates**
- Updated API endpoints to work with Django
- Modified authentication flow for JWT tokens
- Updated base URL to Django server (port 8000)

## 🗂️ New Project Structure

```
backend_django/
├── manage.py
├── requirements.txt
├── setup.py
├── start_server.py
├── colfriend/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   ├── wsgi.py
│   └── asgi.py
├── apps/
│   ├── authentication/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── urls.py
│   ├── posts/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── urls.py
│   ├── chat/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── consumers.py
│   │   └── routing.py
│   ├── colleges/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── urls.py
│   └── users/
│       ├── serializers.py
│       ├── views.py
│       └── urls.py
└── README.md
```

## 🚀 Quick Start

### 1. Setup Django Backend

```bash
# Navigate to Django backend
cd backend_django

# Install dependencies
pip install -r requirements.txt

# Run setup script
python setup.py

# Start the server
python start_server.py
```

### 2. Update Frontend

The frontend has been automatically updated to work with Django:
- API base URL changed to `http://localhost:8000/api`
- Authentication endpoints updated
- JWT token handling updated

### 3. Start Both Servers

```bash
# Terminal 1: Django Backend
cd backend_django
python start_server.py

# Terminal 2: Frontend
cd frontend
npm run dev
```

## 🔄 API Endpoint Changes

### Authentication Endpoints

| Node.js | Django | Method | Description |
|---------|--------|--------|-------------|
| `/api/auth/register` | `/api/auth/register/` | POST | User registration |
| `/api/auth/login` | `/api/auth/login/` | POST | User login |
| `/api/auth/logout` | `/api/auth/logout/` | POST | User logout |
| `/api/auth/me` | `/api/auth/me/` | GET | Get current user |
| `/api/auth/profile` | `/api/auth/profile/` | PUT | Update profile |
| `/api/auth/password` | `/api/auth/change-password/` | POST | Change password |

### Posts Endpoints

| Node.js | Django | Method | Description |
|---------|--------|--------|-------------|
| `/api/posts` | `/api/posts/` | GET/POST | List/Create posts |
| `/api/posts/:id` | `/api/posts/:id/` | GET/PUT/DELETE | Post details |
| `/api/posts/:id/like` | `/api/posts/:id/like/` | POST | Like/unlike post |
| `/api/posts/:id/save` | `/api/posts/:id/save/` | POST | Save/unsave post |
| `/api/posts/:id/comments` | `/api/posts/:id/comments/` | POST | Add comment |

### New Endpoints

| Django Endpoint | Method | Description |
|-----------------|--------|-------------|
| `/api/posts/groups/` | GET/POST | Anonymous groups |
| `/api/posts/groups/:id/join/` | POST | Join group |
| `/api/posts/groups/:id/messages/` | GET/POST | Group messages |
| `/api/chat/rooms/` | GET/POST | Chat rooms |
| `/api/chat/rooms/:id/messages/` | GET/POST | Room messages |
| `/api/colleges/` | GET/POST | Colleges |
| `/api/users/search/` | GET | User search |

## 🔐 Authentication Changes

### JWT Token Structure

**Node.js Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": { ... }
}
```

**Django Response:**
```json
{
  "success": true,
  "tokens": {
    "access": "access_token_here",
    "refresh": "refresh_token_here"
  },
  "data": { ... }
}
```

### Token Storage

The frontend now stores both access and refresh tokens:
```javascript
localStorage.setItem('token', tokens.access);
localStorage.setItem('refreshToken', tokens.refresh);
```

## 📊 Database Changes

### User Model

**Node.js (Mongoose):**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  password: String,
  role: String,
  // ... other fields
}
```

**Django (PostgreSQL/SQLite):**
```python
{
  id: Integer,
  username: String,
  email: String,
  password: String,
  role: String,
  first_name: String,
  last_name: String,
  // ... other fields
}
```

### Post Model

**Node.js:**
```javascript
{
  _id: ObjectId,
  author: ObjectId,
  title: String,
  content: String,
  type: String,
  media: [Object],
  // ... other fields
}
```

**Django:**
```python
{
  id: Integer,
  author: ForeignKey,
  title: String,
  content: TextField,
  post_type: String,
  media: RelatedManager,
  // ... other fields
}
```

## 🔄 Real-time Features

### WebSocket Endpoints

**Node.js (Socket.io):**
```javascript
// Client
const socket = io('http://localhost:5000');

// Server
io.on('connection', (socket) => {
  socket.on('join_chat', (data) => {
    // Handle chat
  });
});
```

**Django (Channels):**
```javascript
// Client
const socket = new WebSocket('ws://localhost:8000/ws/chat/room_id/');

// Server
class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        # Handle connection
        pass
```

## 🛠️ Development Commands

### Django Backend

```bash
# Start server
python manage.py runserver

# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run tests
python manage.py test

# Collect static files
python manage.py collectstatic
```

### Frontend (No Changes)

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 🔧 Configuration

### Environment Variables

Create `.env` file in `backend_django/`:

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
REDIS_URL=redis://localhost:6379/0
FRONTEND_URL=http://localhost:3000
```

### Database Configuration

**SQLite (Default):**
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}
```

**PostgreSQL (Production):**
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'colfriend',
        'USER': 'postgres',
        'PASSWORD': 'password',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
```

## 🚀 Deployment

### Using Gunicorn

```bash
# Install Gunicorn
pip install gunicorn

# Run with Gunicorn
gunicorn colfriend.wsgi:application --bind 0.0.0.0:8000
```

### Using Docker

```dockerfile
FROM python:3.11
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["gunicorn", "colfriend.wsgi:application", "--bind", "0.0.0.0:8000"]
```

## 🔍 Testing

### Backend Testing

```bash
# Run all tests
python manage.py test

# Run specific app tests
python manage.py test apps.authentication

# Run with coverage
coverage run --source='.' manage.py test
coverage report
```

### Frontend Testing

```bash
# Run tests (if configured)
npm test

# Run linting
npm run lint
```

## 📈 Performance Improvements

### Django Advantages

1. **ORM Performance**: Django ORM is highly optimized
2. **Caching**: Built-in caching framework
3. **Database Optimization**: Query optimization tools
4. **Admin Panel**: Built-in admin interface
5. **Security**: Built-in security features

### Recommended Optimizations

1. **Database Indexing**: Add indexes for frequently queried fields
2. **Caching**: Implement Redis caching for frequently accessed data
3. **CDN**: Use CDN for static files
4. **Database Connection Pooling**: Configure connection pooling
5. **Gzip Compression**: Enable gzip compression

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure CORS is properly configured
2. **Database Connection**: Check database credentials
3. **Static Files**: Run `collectstatic` command
4. **Migrations**: Ensure all migrations are applied
5. **Redis Connection**: Check Redis server is running

### Debug Mode

```python
# settings.py
DEBUG = True
ALLOWED_HOSTS = ['*']  # Only for development
```

## 📚 Additional Resources

- [Django Documentation](https://docs.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/)
- [Django Channels](https://channels.readthedocs.io/)
- [JWT with Django](https://django-rest-framework-simplejwt.readthedocs.io/)

## 🎉 Migration Complete!

Your COLFRIEND platform has been successfully migrated from Node.js to Django! The new backend provides:

- ✅ Better performance and scalability
- ✅ Built-in admin panel
- ✅ Comprehensive API documentation
- ✅ Enhanced security features
- ✅ Better database management
- ✅ Real-time chat functionality
- ✅ File upload handling
- ✅ Role-based access control

Start both servers and enjoy your new Django-powered COLFRIEND platform! 🚀
