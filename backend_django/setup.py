#!/usr/bin/env python3
"""
Setup script for COLFRIEND Django backend
"""

import os
import sys
import subprocess
import django
from django.core.management import execute_from_command_line

def run_command(command, description):
    """Run a command and handle errors"""
    print(f"🔄 {description}...")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} completed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed:")
        print(f"Error: {e.stderr}")
        return False

def setup_django():
    """Setup Django project"""
    print("🚀 Setting up COLFRIEND Django Backend...")
    
    # Check if we're in the right directory
    if not os.path.exists('manage.py'):
        print("❌ Error: manage.py not found. Please run this script from the backend_django directory.")
        return False
    
    # Install requirements
    if not run_command("pip install -r requirements.txt", "Installing Python dependencies"):
        return False
    
    # Create .env file if it doesn't exist
    if not os.path.exists('.env'):
        print("📝 Creating .env file...")
        with open('.env', 'w') as f:
            f.write("""# Django Settings
SECRET_KEY=django-insecure-colfriend-super-secret-key-2024
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database
DATABASE_URL=sqlite:///db.sqlite3

# JWT Settings
JWT_ACCESS_TOKEN_LIFETIME=7
JWT_REFRESH_TOKEN_LIFETIME=30

# Redis (for channels)
REDIS_URL=redis://localhost:6379/0

# Email Settings
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Media Files
MEDIA_ROOT=media/
STATIC_ROOT=staticfiles/

# Celery
CELERY_BROKER_URL=redis://localhost:6379/1
CELERY_RESULT_BACKEND=redis://localhost:6379/1
""")
        print("✅ .env file created")
    
    # Set Django settings
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'colfriend.settings')
    django.setup()
    
    # Run migrations
    if not run_command("python manage.py makemigrations", "Creating database migrations"):
        return False
    
    if not run_command("python manage.py migrate", "Running database migrations"):
        return False
    
    # Create superuser
    print("👤 Creating superuser...")
    try:
        from django.contrib.auth import get_user_model
        User = get_user_model()
        
        if not User.objects.filter(email='admin@colfriend.com').exists():
            User.objects.create_superuser(
                username='admin',
                email='admin@colfriend.com',
                password='admin123',
                first_name='Admin',
                last_name='User',
                role='admin'
            )
            print("✅ Superuser created (admin@colfriend.com / admin123)")
        else:
            print("✅ Superuser already exists")
    except Exception as e:
        print(f"❌ Error creating superuser: {e}")
        return False
    
    # Create sample data
    print("📊 Creating sample data...")
    try:
        from apps.colleges.models import College, Program
        from apps.posts.models import Post, AnonymousGroup
        from django.contrib.auth import get_user_model
        
        User = get_user_model()
        
        # Create sample college
        if not College.objects.filter(name='Sample University').exists():
            college = College.objects.create(
                name='Sample University',
                short_name='SU',
                description='A leading educational institution',
                country='United States',
                state='California',
                city='San Francisco',
                college_type='public',
                rating=4.5,
                acceptance_rate=75.0,
                average_sat=1200,
                average_gpa=3.5,
                tuition_in_state=15000,
                tuition_out_state=30000
            )
            print("✅ Sample college created")
        
        # Create sample programs
        if not Program.objects.filter(name='Computer Science').exists():
            Program.objects.create(
                college=college,
                name='Computer Science',
                degree_type='bachelor',
                department='Computer Science',
                description='Comprehensive computer science program',
                duration_years=4,
                credits_required=120,
                min_gpa=3.0,
                min_sat=1100
            )
            print("✅ Sample program created")
        
        # Create sample anonymous group
        if not AnonymousGroup.objects.filter(name='Math Study Group').exists():
            AnonymousGroup.objects.create(
                name='Math Study Group',
                description='Anonymous group for math students',
                subject='Mathematics',
                created_by=User.objects.first(),
                max_members=30,
                is_private=False
            )
            print("✅ Sample anonymous group created")
        
    except Exception as e:
        print(f"⚠️  Warning: Could not create sample data: {e}")
    
    print("\n🎉 Django backend setup completed successfully!")
    print("\n📋 Next steps:")
    print("1. Start the Django server: python manage.py runserver")
    print("2. Access the admin panel: http://localhost:8000/admin/")
    print("3. API endpoints: http://localhost:8000/api/")
    print("4. Admin credentials: admin@colfriend.com / admin123")
    
    return True

if __name__ == "__main__":
    success = setup_django()
    sys.exit(0 if success else 1)
