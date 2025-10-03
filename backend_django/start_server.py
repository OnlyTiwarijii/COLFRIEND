#!/usr/bin/env python3
"""
Start COLFRIEND Django backend server
"""

import os
import sys
import subprocess
import django
from django.core.management import execute_from_command_line

def start_server():
    """Start Django development server"""
    print("🚀 Starting COLFRIEND Django Backend...")
    
    # Check if we're in the right directory
    if not os.path.exists('manage.py'):
        print("❌ Error: manage.py not found. Please run this script from the backend_django directory.")
        return False
    
    # Set Django settings
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'colfriend.settings')
    django.setup()
    
    print("🌐 Starting Django development server on http://localhost:8000")
    print("📚 API Documentation: http://localhost:8000/api/")
    print("🔧 Admin Panel: http://localhost:8000/admin/")
    print("🛑 Press Ctrl+C to stop the server")
    print("-" * 50)
    
    try:
        # Start the server
        execute_from_command_line(['manage.py', 'runserver', '0.0.0.0:8000'])
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
        return True
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        return False

if __name__ == "__main__":
    success = start_server()
    sys.exit(0 if success else 1)
