from rest_framework import serializers
from django.contrib.auth import get_user_model
from apps.authentication.serializers import UserProfileSerializer

User = get_user_model()


class UserSearchSerializer(serializers.ModelSerializer):
    """Serializer for user search results"""
    full_name = serializers.ReadOnlyField()
    role_display = serializers.SerializerMethodField()
    college_name = serializers.SerializerMethodField()
    is_online = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'full_name',
            'role', 'role_display', 'avatar', 'bio', 'college', 'college_name',
            'major', 'graduation_year', 'interests', 'skills', 'is_online',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_role_display(self, obj):
        return obj.get_role_display_name()
    
    def get_college_name(self, obj):
        return obj.college.name if obj.college else None
    
    def get_is_online(self, obj):
        try:
            return obj.presence.status == 'online'
        except:
            return False


class UserConnectionSerializer(serializers.ModelSerializer):
    """Serializer for user connections/friends"""
    full_name = serializers.ReadOnlyField()
    role_display = serializers.SerializerMethodField()
    college_name = serializers.SerializerMethodField()
    is_online = serializers.SerializerMethodField()
    connection_status = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'first_name', 'last_name', 'full_name',
            'role', 'role_display', 'avatar', 'bio', 'college', 'college_name',
            'major', 'graduation_year', 'interests', 'skills', 'is_online',
            'connection_status', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_role_display(self, obj):
        return obj.get_role_display_name()
    
    def get_college_name(self, obj):
        return obj.college.name if obj.college else None
    
    def get_is_online(self, obj):
        try:
            return obj.presence.status == 'online'
        except:
            return False
    
    def get_connection_status(self, obj):
        # This would be implemented based on your connection/friendship logic
        return 'connected'  # or 'pending', 'not_connected', etc.


class UserStatsSerializer(serializers.Serializer):
    """Serializer for user statistics"""
    total_posts = serializers.IntegerField()
    total_likes = serializers.IntegerField()
    total_comments = serializers.IntegerField()
    total_connections = serializers.IntegerField()
    total_groups = serializers.IntegerField()
    study_hours = serializers.IntegerField()
    achievements = serializers.IntegerField()
    ai_sessions = serializers.IntegerField()
