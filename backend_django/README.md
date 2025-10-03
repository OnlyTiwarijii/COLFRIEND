# COLFRIEND Django Backend

A comprehensive Django REST API backend for the COLFRIEND educational social platform.

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **Posts & Content**: Educational content sharing with media support
- **Anonymous Groups**: Study groups with anonymous messaging
- **Real-time Chat**: WebSocket-based chat system
- **College Management**: College and program information
- **User Management**: User profiles, connections, and recommendations

## Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Set Up Environment

```bash
cp env.example .env
# Edit .env with your configuration
```

### 3. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 4. Create Superuser

```bash
python manage.py createsuperuser
```

### 5. Run Development Server

```bash
python manage.py runserver
```

The API will be available at `http://localhost:8000/api/`

## API Endpoints

### Authentication
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/logout/` - User logout
- `GET /api/auth/me/` - Get current user profile
- `PUT /api/auth/profile/` - Update user profile
- `POST /api/auth/change-password/` - Change password
- `POST /api/auth/forgot-password/` - Forgot password
- `POST /api/auth/reset-password/<uid>/<token>/` - Reset password

### Posts
- `GET /api/posts/` - List posts
- `POST /api/posts/` - Create post
- `GET /api/posts/<id>/` - Get post details
- `PUT /api/posts/<id>/` - Update post
- `DELETE /api/posts/<id>/` - Delete post
- `POST /api/posts/<id>/like/` - Like/unlike post
- `POST /api/posts/<id>/save/` - Save/unsave post
- `POST /api/posts/<id>/comments/` - Add comment
- `DELETE /api/posts/comments/<id>/` - Delete comment

### Anonymous Groups
- `GET /api/posts/groups/` - List anonymous groups
- `POST /api/posts/groups/` - Create anonymous group
- `GET /api/posts/groups/<id>/` - Get group details
- `POST /api/posts/groups/<id>/join/` - Join group
- `POST /api/posts/groups/<id>/leave/` - Leave group
- `GET /api/posts/groups/<id>/messages/` - Get group messages
- `POST /api/posts/groups/<id>/messages/` - Send group message

### Chat
- `GET /api/chat/rooms/` - List chat rooms
- `POST /api/chat/rooms/` - Create chat room
- `GET /api/chat/rooms/<id>/` - Get room details
- `GET /api/chat/rooms/<id>/messages/` - Get room messages
- `POST /api/chat/rooms/<id>/messages/` - Send message
- `POST /api/chat/messages/<id>/read/` - Mark message as read
- `POST /api/chat/notifications/` - Get notifications

### Colleges
- `GET /api/colleges/` - List colleges
- `POST /api/colleges/` - Create college
- `GET /api/colleges/<id>/` - Get college details
- `GET /api/colleges/search/` - Search colleges
- `GET /api/colleges/<id>/programs/` - Get college programs

### Users
- `GET /api/users/search/` - Search users
- `GET /api/users/<id>/` - Get user profile
- `GET /api/users/connections/` - Get user connections
- `GET /api/users/<id>/stats/` - Get user statistics
- `POST /api/users/<id>/connect/` - Send connection request

## WebSocket Endpoints

- `ws://localhost:8000/ws/chat/<room_id>/` - Chat room WebSocket
- `ws://localhost:8000/ws/chat/notifications/` - Notifications WebSocket

## Database Models

### User
- Custom user model with role-based access
- Supports student, teacher, influencer, admin roles
- Includes academic and social information

### Post
- Educational content sharing
- Supports text, image, video, document types
- Anonymous posting capability
- Like, save, and comment functionality

### AnonymousGroup
- Study groups with anonymous messaging
- Subject-based organization
- Member management

### ChatRoom & Message
- Real-time messaging system
- File attachments support
- Message reactions
- Read status tracking

### College & Program
- College and university information
- Academic programs and degrees
- Admission requirements and statistics

## Configuration

### Environment Variables

- `SECRET_KEY`: Django secret key
- `DEBUG`: Debug mode (True/False)
- `DATABASE_URL`: Database connection string
- `REDIS_URL`: Redis connection for channels
- `FRONTEND_URL`: Frontend URL for CORS

### Database

Default uses SQLite for development. For production, use PostgreSQL:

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

## Development

### Running Tests

```bash
python manage.py test
```

### Creating Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### Collecting Static Files

```bash
python manage.py collectstatic
```

## Production Deployment

### Using Gunicorn

```bash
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

## API Documentation

The API follows RESTful conventions and returns JSON responses:

```json
{
    "success": true,
    "message": "Operation successful",
    "data": { ... },
    "errors": { ... }
}
```

## Authentication

All protected endpoints require JWT authentication:

```bash
Authorization: Bearer <access_token>
```

## Error Handling

The API returns appropriate HTTP status codes and error messages:

- `200 OK`: Success
- `201 Created`: Resource created
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Permission denied
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License.
