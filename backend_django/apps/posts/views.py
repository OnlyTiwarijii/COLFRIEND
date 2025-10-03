from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Q, Count
from django.shortcuts import get_object_or_404
from .models import Post, MediaFile, Comment, AnonymousGroup, GroupMessage
from .serializers import (
    PostSerializer, PostCreateSerializer, CommentSerializer,
    AnonymousGroupSerializer, AnonymousGroupCreateSerializer,
    GroupMessageSerializer, GroupMessageCreateSerializer
)


class PostListCreateView(generics.ListCreateAPIView):
    """List and create posts"""
    queryset = Post.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return PostCreateSerializer
        return PostSerializer
    
    def get_queryset(self):
        queryset = Post.objects.select_related('author').prefetch_related('media', 'comments', 'likes', 'saves')
        
        # Filter by category
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category=category)
        
        # Filter by post type
        post_type = self.request.query_params.get('type')
        if post_type:
            queryset = queryset.filter(post_type=post_type)
        
        # Filter by subject
        subject = self.request.query_params.get('subject')
        if subject:
            queryset = queryset.filter(subject=subject)
        
        # Search functionality
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(content__icontains=search) |
                Q(tags__icontains=search)
            )
        
        # Filter by visibility
        user = self.request.user
        queryset = queryset.filter(
            Q(visibility='public') |
            Q(visibility='friends', author__in=user.friends.all()) |
            Q(author=user)
        )
        
        return queryset
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class PostDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, and delete posts"""
    queryset = Post.objects.all()
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return PostCreateSerializer
        return PostSerializer
    
    def perform_update(self, serializer):
        # Only allow author to update their own posts
        if serializer.instance.author != self.request.user:
            raise permissions.PermissionDenied("You can only update your own posts")
        serializer.save()
    
    def perform_destroy(self, instance):
        # Only allow author to delete their own posts
        if instance.author != self.request.user:
            raise permissions.PermissionDenied("You can only delete your own posts")
        instance.delete()


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def like_post(request, post_id):
    """Like or unlike a post"""
    post = get_object_or_404(Post, id=post_id)
    user = request.user
    
    if post.likes.filter(id=user.id).exists():
        post.likes.remove(user)
        liked = False
    else:
        post.likes.add(user)
        liked = True
    
    post.update_like_count()
    
    return Response({
        'success': True,
        'liked': liked,
        'like_count': post.like_count
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def save_post(request, post_id):
    """Save or unsave a post"""
    post = get_object_or_404(Post, id=post_id)
    user = request.user
    
    if post.saves.filter(id=user.id).exists():
        post.saves.remove(user)
        saved = False
    else:
        post.saves.add(user)
        saved = True
    
    return Response({
        'success': True,
        'saved': saved
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def add_comment(request, post_id):
    """Add a comment to a post"""
    post = get_object_or_404(Post, id=post_id)
    serializer = CommentSerializer(data=request.data)
    
    if serializer.is_valid():
        comment = serializer.save(post=post, author=request.user)
        post.update_comment_count()
        
        return Response({
            'success': True,
            'message': 'Comment added successfully',
            'data': CommentSerializer(comment).data
        }, status=status.HTTP_201_CREATED)
    
    return Response({
        'success': False,
        'message': 'Failed to add comment',
        'errors': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_comment(request, comment_id):
    """Delete a comment"""
    comment = get_object_or_404(Comment, id=comment_id)
    
    if comment.author != request.user:
        raise permissions.PermissionDenied("You can only delete your own comments")
    
    post = comment.post
    comment.delete()
    post.update_comment_count()
    
    return Response({
        'success': True,
        'message': 'Comment deleted successfully'
    })


# Anonymous Groups Views
class AnonymousGroupListCreateView(generics.ListCreateAPIView):
    """List and create anonymous groups"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return AnonymousGroupCreateSerializer
        return AnonymousGroupSerializer
    
    def get_queryset(self):
        queryset = AnonymousGroup.objects.all()
        
        # Filter by subject
        subject = self.request.query_params.get('subject')
        if subject:
            queryset = queryset.filter(subject=subject)
        
        # Search functionality
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search) |
                Q(tags__icontains=search)
            )
        
        return queryset


class AnonymousGroupDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, and delete anonymous groups"""
    queryset = AnonymousGroup.objects.all()
    serializer_class = AnonymousGroupSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_update(self, serializer):
        # Only allow creator to update the group
        if serializer.instance.created_by != self.request.user:
            raise permissions.PermissionDenied("You can only update groups you created")
        serializer.save()
    
    def perform_destroy(self, instance):
        # Only allow creator to delete the group
        if instance.created_by != self.request.user:
            raise permissions.PermissionDenied("You can only delete groups you created")
        instance.delete()


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def join_group(request, group_id):
    """Join an anonymous group"""
    group = get_object_or_404(AnonymousGroup, id=group_id)
    user = request.user
    
    if group.members.filter(id=user.id).exists():
        return Response({
            'success': False,
            'message': 'You are already a member of this group'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    if group.member_count >= group.max_members:
        return Response({
            'success': False,
            'message': 'Group is full'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    group.members.add(user)
    group.update_member_count()
    
    return Response({
        'success': True,
        'message': 'Successfully joined the group',
        'member_count': group.member_count
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def leave_group(request, group_id):
    """Leave an anonymous group"""
    group = get_object_or_404(AnonymousGroup, id=group_id)
    user = request.user
    
    if not group.members.filter(id=user.id).exists():
        return Response({
            'success': False,
            'message': 'You are not a member of this group'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    group.members.remove(user)
    group.update_member_count()
    
    return Response({
        'success': True,
        'message': 'Successfully left the group',
        'member_count': group.member_count
    })


# Group Messages Views
class GroupMessageListCreateView(generics.ListCreateAPIView):
    """List and create group messages"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return GroupMessageCreateSerializer
        return GroupMessageSerializer
    
    def get_queryset(self):
        group_id = self.kwargs['group_id']
        group = get_object_or_404(AnonymousGroup, id=group_id)
        
        # Check if user is a member of the group
        if not group.members.filter(id=self.request.user.id).exists():
            raise permissions.PermissionDenied("You must be a member of this group to view messages")
        
        return GroupMessage.objects.filter(group=group).select_related('author')
    
    def perform_create(self, serializer):
        group_id = self.kwargs['group_id']
        group = get_object_or_404(AnonymousGroup, id=group_id)
        
        # Check if user is a member of the group
        if not group.members.filter(id=self.request.user.id).exists():
            raise permissions.PermissionDenied("You must be a member of this group to send messages")
        
        serializer.save(author=self.request.user, group=group)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def like_group_message(request, message_id):
    """Like or unlike a group message"""
    message = get_object_or_404(GroupMessage, id=message_id)
    user = request.user
    
    # Check if user is a member of the group
    if not message.group.members.filter(id=user.id).exists():
        raise permissions.PermissionDenied("You must be a member of this group")
    
    if message.likes.filter(id=user.id).exists():
        message.likes.remove(user)
        liked = False
    else:
        message.likes.add(user)
        liked = True
    
    message.update_like_count()
    
    return Response({
        'success': True,
        'liked': liked,
        'like_count': message.like_count
    })
