from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Q, Count
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model
from .serializers import UserSearchSerializer, UserConnectionSerializer, UserStatsSerializer

User = get_user_model()


class UserSearchView(generics.ListAPIView):
    """Search for users"""
    serializer_class = UserSearchSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        queryset = User.objects.filter(is_active=True).exclude(id=self.request.user.id)
        
        # Search by name, email, or username
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search) |
                Q(username__icontains=search) |
                Q(email__icontains=search)
            )
        
        # Filter by role
        role = self.request.query_params.get('role')
        if role:
            queryset = queryset.filter(role=role)
        
        # Filter by college
        college_id = self.request.query_params.get('college_id')
        if college_id:
            queryset = queryset.filter(college_id=college_id)
        
        # Filter by major
        major = self.request.query_params.get('major')
        if major:
            queryset = queryset.filter(major__icontains=major)
        
        # Filter by graduation year
        graduation_year = self.request.query_params.get('graduation_year')
        if graduation_year:
            queryset = queryset.filter(graduation_year=graduation_year)
        
        # Filter by interests
        interests = self.request.query_params.getlist('interests')
        if interests:
            for interest in interests:
                queryset = queryset.filter(interests__icontains=interest)
        
        # Filter by skills
        skills = self.request.query_params.getlist('skills')
        if skills:
            for skill in skills:
                queryset = queryset.filter(skills__icontains=skill)
        
        return queryset.select_related('college')


class UserDetailView(generics.RetrieveAPIView):
    """Get user profile details"""
    queryset = User.objects.filter(is_active=True)
    serializer_class = UserSearchSerializer
    permission_classes = [permissions.IsAuthenticated]


class UserConnectionsView(generics.ListAPIView):
    """Get user connections/friends"""
    serializer_class = UserConnectionSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        # This is a simplified implementation
        # In a real app, you'd have a separate Friendship/Connection model
        # For now, we'll return users from the same college
        if user.college:
            return User.objects.filter(
                college=user.college,
                is_active=True
            ).exclude(id=user.id)
        
        return User.objects.none()


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_stats(request, user_id):
    """Get user statistics"""
    user = get_object_or_404(User, id=user_id, is_active=True)
    
    # Calculate statistics
    stats = {
        'total_posts': user.posts.count(),
        'total_likes': user.liked_posts.count(),
        'total_comments': user.comments.count(),
        'total_connections': 0,  # Would be calculated from connections model
        'total_groups': user.anonymous_groups.count(),
        'study_hours': 0,  # Would be calculated from study sessions
        'achievements': 0,  # Would be calculated from achievements
        'ai_sessions': 0,  # Would be calculated from AI interactions
    }
    
    serializer = UserStatsSerializer(stats)
    
    return Response({
        'success': True,
        'data': serializer.data
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def send_connection_request(request, user_id):
    """Send a connection request to another user"""
    target_user = get_object_or_404(User, id=user_id, is_active=True)
    
    if target_user == request.user:
        return Response({
            'success': False,
            'message': 'Cannot send connection request to yourself'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Check if already connected
    # This would be implemented with a proper connection model
    # For now, we'll just return a success message
    
    return Response({
        'success': True,
        'message': f'Connection request sent to {target_user.get_full_name()}'
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def accept_connection_request(request, user_id):
    """Accept a connection request"""
    target_user = get_object_or_404(User, id=user_id, is_active=True)
    
    # This would be implemented with a proper connection model
    # For now, we'll just return a success message
    
    return Response({
        'success': True,
        'message': f'Connection request accepted from {target_user.get_full_name()}'
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def reject_connection_request(request, user_id):
    """Reject a connection request"""
    target_user = get_object_or_404(User, id=user_id, is_active=True)
    
    # This would be implemented with a proper connection model
    # For now, we'll just return a success message
    
    return Response({
        'success': True,
        'message': f'Connection request rejected from {target_user.get_full_name()}'
    })


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def remove_connection(request, user_id):
    """Remove a connection"""
    target_user = get_object_or_404(User, id=user_id, is_active=True)
    
    # This would be implemented with a proper connection model
    # For now, we'll just return a success message
    
    return Response({
        'success': True,
        'message': f'Connection removed with {target_user.get_full_name()}'
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def online_users(request):
    """Get list of online users"""
    from apps.chat.models import UserPresence
    
    online_presences = UserPresence.objects.filter(status='online')
    online_users = [presence.user for presence in online_presences]
    
    serializer = UserSearchSerializer(online_users, many=True)
    
    return Response({
        'success': True,
        'data': serializer.data
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_activity(request, user_id):
    """Get user activity feed"""
    user = get_object_or_404(User, id=user_id, is_active=True)
    
    # Get recent posts
    recent_posts = user.posts.order_by('-created_at')[:10]
    
    # Get recent comments
    recent_comments = user.comments.order_by('-created_at')[:10]
    
    # Get recent group activity
    recent_groups = user.anonymous_groups.order_by('-created_at')[:5]
    
    activity_data = {
        'recent_posts': [
            {
                'id': post.id,
                'title': post.title,
                'content': post.content[:100] + '...' if len(post.content) > 100 else post.content,
                'created_at': post.created_at,
                'like_count': post.like_count,
                'comment_count': post.comment_count
            }
            for post in recent_posts
        ],
        'recent_comments': [
            {
                'id': comment.id,
                'content': comment.content[:100] + '...' if len(comment.content) > 100 else comment.content,
                'post_title': comment.post.title,
                'created_at': comment.created_at,
                'like_count': comment.like_count
            }
            for comment in recent_comments
        ],
        'recent_groups': [
            {
                'id': group.id,
                'name': group.name,
                'subject': group.subject,
                'member_count': group.member_count,
                'created_at': group.created_at
            }
            for group in recent_groups
        ]
    }
    
    return Response({
        'success': True,
        'data': activity_data
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_recommendations(request):
    """Get user recommendations based on interests, college, etc."""
    user = request.user
    
    # Get users with similar interests
    similar_users = User.objects.filter(
        is_active=True,
        interests__overlap=user.interests
    ).exclude(id=user.id)[:10]
    
    # Get users from same college
    college_users = User.objects.filter(
        college=user.college,
        is_active=True
    ).exclude(id=user.id)[:10]
    
    # Get users with similar skills
    skill_users = User.objects.filter(
        is_active=True,
        skills__overlap=user.skills
    ).exclude(id=user.id)[:10]
    
    # Combine and deduplicate
    all_users = list(similar_users) + list(college_users) + list(skill_users)
    unique_users = list({user.id: user for user in all_users}.values())[:20]
    
    serializer = UserSearchSerializer(unique_users, many=True)
    
    return Response({
        'success': True,
        'data': serializer.data
    })
