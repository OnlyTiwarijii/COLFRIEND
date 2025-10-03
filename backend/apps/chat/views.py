from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Q, Count
from .models import ChatRoom, Message, MessageReaction, ChatNotification, UserPresence
from .serializers import (
    ChatRoomSerializer, ChatRoomCreateSerializer, MessageSerializer,
    MessageCreateSerializer, MessageReactionSerializer, MessageReactionCreateSerializer,
    ChatNotificationSerializer
)


class ChatRoomListCreateView(generics.ListCreateAPIView):
    """List and create chat rooms"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ChatRoomCreateSerializer
        return ChatRoomSerializer
    
    def get_queryset(self):
        user = self.request.user
        return ChatRoom.objects.filter(participants=user).distinct()
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ChatRoomDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, and delete chat rooms"""
    queryset = ChatRoom.objects.all()
    serializer_class = ChatRoomSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return ChatRoom.objects.filter(participants=user)


class MessageListCreateView(generics.ListCreateAPIView):
    """List and create messages in a chat room"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return MessageCreateSerializer
        return MessageSerializer
    
    def get_queryset(self):
        room_id = self.kwargs['room_id']
        room = get_object_or_404(ChatRoom, id=room_id)
        
        # Check if user is a participant
        if not room.participants.filter(id=self.request.user.id).exists():
            raise permissions.PermissionDenied("You are not a participant in this room")
        
        return Message.objects.filter(room=room, is_deleted=False).select_related('sender')
    
    def perform_create(self, serializer):
        room_id = self.kwargs['room_id']
        room = get_object_or_404(ChatRoom, id=room_id)
        
        # Check if user is a participant
        if not room.participants.filter(id=self.request.user.id).exists():
            raise permissions.PermissionDenied("You are not a participant in this room")
        
        serializer.save(sender=self.request.user, room=room)


class MessageDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, and delete messages"""
    queryset = Message.objects.all()
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return Message.objects.filter(sender=user)
    
    def perform_update(self, serializer):
        # Mark as edited
        serializer.save(is_edited=True)
    
    def perform_destroy(self, instance):
        # Soft delete
        instance.is_deleted = True
        instance.save(update_fields=['is_deleted'])


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_message_read(request, message_id):
    """Mark a message as read"""
    message = get_object_or_404(Message, id=message_id)
    
    # Check if user is a participant in the room
    if not message.room.participants.filter(id=request.user.id).exists():
        raise permissions.PermissionDenied("You are not a participant in this room")
    
    message.mark_as_read(request.user)
    
    return Response({
        'success': True,
        'message': 'Message marked as read'
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_room_read(request, room_id):
    """Mark all messages in a room as read"""
    room = get_object_or_404(ChatRoom, id=room_id)
    
    # Check if user is a participant
    if not room.participants.filter(id=request.user.id).exists():
        raise permissions.PermissionDenied("You are not a participant in this room")
    
    # Mark all unread messages as read
    unread_messages = room.messages.filter(
        is_deleted=False,
        read_by__isnull=True
    ).exclude(sender=request.user)
    
    for message in unread_messages:
        message.mark_as_read(request.user)
    
    return Response({
        'success': True,
        'message': f'Marked {unread_messages.count()} messages as read'
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def add_reaction(request, message_id):
    """Add a reaction to a message"""
    message = get_object_or_404(Message, id=message_id)
    
    # Check if user is a participant in the room
    if not message.room.participants.filter(id=request.user.id).exists():
        raise permissions.PermissionDenied("You are not a participant in this room")
    
    serializer = MessageReactionCreateSerializer(
        data=request.data,
        context={'request': request, 'message': message}
    )
    
    if serializer.is_valid():
        # Check if user already reacted with this reaction type
        existing_reaction = MessageReaction.objects.filter(
            message=message,
            user=request.user,
            reaction_type=serializer.validated_data['reaction_type']
        ).first()
        
        if existing_reaction:
            # Remove existing reaction
            existing_reaction.delete()
            return Response({
                'success': True,
                'message': 'Reaction removed',
                'reaction_added': False
            })
        else:
            # Add new reaction
            serializer.save()
            return Response({
                'success': True,
                'message': 'Reaction added',
                'reaction_added': True
            })
    
    return Response({
        'success': False,
        'message': 'Failed to add reaction',
        'errors': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def notifications(request):
    """Get user notifications"""
    notifications = ChatNotification.objects.filter(
        user=request.user
    ).order_by('-created_at')[:50]
    
    serializer = ChatNotificationSerializer(notifications, many=True)
    
    return Response({
        'success': True,
        'data': serializer.data
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_notification_read(request, notification_id):
    """Mark a notification as read"""
    notification = get_object_or_404(ChatNotification, id=notification_id, user=request.user)
    notification.mark_as_read()
    
    return Response({
        'success': True,
        'message': 'Notification marked as read'
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_all_notifications_read(request):
    """Mark all notifications as read"""
    notifications = ChatNotification.objects.filter(user=request.user, is_read=False)
    count = notifications.count()
    
    for notification in notifications:
        notification.mark_as_read()
    
    return Response({
        'success': True,
        'message': f'Marked {count} notifications as read'
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def update_presence(request):
    """Update user presence status"""
    status = request.data.get('status', 'online')
    room_id = request.data.get('room_id')
    
    if status not in ['online', 'away', 'busy', 'offline']:
        return Response({
            'success': False,
            'message': 'Invalid status'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    room = None
    if room_id:
        room = get_object_or_404(ChatRoom, id=room_id)
        # Check if user is a participant
        if not room.participants.filter(id=request.user.id).exists():
            return Response({
                'success': False,
                'message': 'You are not a participant in this room'
            }, status=status.HTTP_403_FORBIDDEN)
    
    presence, created = UserPresence.objects.get_or_create(user=request.user)
    presence.update_status(status, room)
    
    return Response({
        'success': True,
        'message': 'Presence updated',
        'status': status
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def set_typing(request):
    """Set typing status"""
    is_typing = request.data.get('is_typing', False)
    room_id = request.data.get('room_id')
    
    if not room_id:
        return Response({
            'success': False,
            'message': 'Room ID is required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    room = get_object_or_404(ChatRoom, id=room_id)
    
    # Check if user is a participant
    if not room.participants.filter(id=request.user.id).exists():
        return Response({
            'success': False,
            'message': 'You are not a participant in this room'
        }, status=status.HTTP_403_FORBIDDEN)
    
    presence, created = UserPresence.objects.get_or_create(user=request.user)
    presence.set_typing(is_typing, room)
    
    return Response({
        'success': True,
        'message': 'Typing status updated',
        'is_typing': is_typing
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def online_users(request):
    """Get list of online users"""
    online_presences = UserPresence.objects.filter(status='online')
    serializer = UserPresenceSerializer(online_presences, many=True)
    
    return Response({
        'success': True,
        'data': serializer.data
    })
