from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class ChatRoom(models.Model):
    """
    Chat room model for direct messages and group chats
    """
    ROOM_TYPES = [
        ('direct', 'Direct Message'),
        ('group', 'Group Chat'),
        ('study', 'Study Group'),
    ]
    
    name = models.CharField(max_length=100, blank=True)
    room_type = models.CharField(max_length=20, choices=ROOM_TYPES, default='direct')
    description = models.TextField(blank=True)
    
    # Participants
    participants = models.ManyToManyField(User, related_name='chat_rooms')
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_rooms')
    
    # Room settings
    is_private = models.BooleanField(default=True)
    max_participants = models.PositiveIntegerField(default=2)
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'chat_rooms'
        ordering = ['-updated_at']
        indexes = [
            models.Index(fields=['room_type', 'created_at']),
            models.Index(fields=['is_private', 'created_at']),
        ]
    
    def __str__(self):
        if self.room_type == 'direct':
            participants = self.participants.all()
            if participants.count() == 2:
                return f"DM: {participants[0].get_full_name()} & {participants[1].get_full_name()}"
        return self.name or f"Chat Room {self.id}"


class Message(models.Model):
    """
    Chat message model
    """
    MESSAGE_TYPES = [
        ('text', 'Text'),
        ('image', 'Image'),
        ('file', 'File'),
        ('system', 'System'),
    ]
    
    room = models.ForeignKey(ChatRoom, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_messages')
    content = models.TextField()
    message_type = models.CharField(max_length=20, choices=MESSAGE_TYPES, default='text')
    
    # File attachments
    attachment = models.FileField(upload_to='chat/attachments/', null=True, blank=True)
    attachment_name = models.CharField(max_length=255, blank=True)
    attachment_size = models.PositiveIntegerField(null=True, blank=True)
    
    # Message status
    is_edited = models.BooleanField(default=False)
    edited_at = models.DateTimeField(null=True, blank=True)
    is_deleted = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(null=True, blank=True)
    
    # Read status
    read_by = models.ManyToManyField(User, related_name='read_messages', blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'chat_messages'
        ordering = ['created_at']
        indexes = [
            models.Index(fields=['room', 'created_at']),
            models.Index(fields=['sender', 'created_at']),
            models.Index(fields=['is_deleted', 'created_at']),
        ]
    
    def __str__(self):
        return f"Message from {self.sender.get_full_name()} in {self.room}"
    
    def mark_as_read(self, user):
        """Mark message as read by user"""
        self.read_by.add(user)
    
    def is_read_by(self, user):
        """Check if message is read by user"""
        return self.read_by.filter(id=user.id).exists()


class MessageReaction(models.Model):
    """
    Message reactions (emojis)
    """
    REACTION_TYPES = [
        ('like', '👍'),
        ('love', '❤️'),
        ('laugh', '😂'),
        ('wow', '😮'),
        ('sad', '😢'),
        ('angry', '😠'),
        ('thumbs_up', '👍'),
        ('thumbs_down', '👎'),
    ]
    
    message = models.ForeignKey(Message, on_delete=models.CASCADE, related_name='reactions')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='message_reactions')
    reaction_type = models.CharField(max_length=20, choices=REACTION_TYPES)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'message_reactions'
        unique_together = ['message', 'user', 'reaction_type']
        indexes = [
            models.Index(fields=['message', 'reaction_type']),
            models.Index(fields=['user', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.user.get_full_name()} reacted {self.reaction_type} to message {self.message.id}"


class ChatNotification(models.Model):
    """
    Chat notifications for unread messages
    """
    NOTIFICATION_TYPES = [
        ('message', 'New Message'),
        ('mention', 'Mention'),
        ('reaction', 'Reaction'),
        ('room_created', 'Room Created'),
        ('room_updated', 'Room Updated'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='chat_notifications')
    room = models.ForeignKey(ChatRoom, on_delete=models.CASCADE, related_name='notifications')
    message = models.ForeignKey(Message, on_delete=models.CASCADE, related_name='notifications', null=True, blank=True)
    notification_type = models.CharField(max_length=20, choices=NOTIFICATION_TYPES, default='message')
    
    # Notification content
    title = models.CharField(max_length=200)
    content = models.TextField()
    
    # Status
    is_read = models.BooleanField(default=False)
    is_sent = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    read_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'chat_notifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read', 'created_at']),
            models.Index(fields=['room', 'created_at']),
            models.Index(fields=['notification_type', 'created_at']),
        ]
    
    def __str__(self):
        return f"Notification for {self.user.get_full_name()}: {self.title}"
    
    def mark_as_read(self):
        """Mark notification as read"""
        self.is_read = True
        from django.utils import timezone
        self.read_at = timezone.now()
        self.save(update_fields=['is_read', 'read_at'])


class UserPresence(models.Model):
    """
    User presence status in chat
    """
    PRESENCE_STATUS = [
        ('online', 'Online'),
        ('away', 'Away'),
        ('busy', 'Busy'),
        ('offline', 'Offline'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='presence')
    status = models.CharField(max_length=20, choices=PRESENCE_STATUS, default='offline')
    last_seen = models.DateTimeField(auto_now=True)
    is_typing = models.BooleanField(default=False)
    current_room = models.ForeignKey(ChatRoom, on_delete=models.SET_NULL, null=True, blank=True)
    
    class Meta:
        db_table = 'user_presence'
    
    def __str__(self):
        return f"{self.user.get_full_name()} - {self.status}"
    
    def update_status(self, status, room=None):
        """Update user presence status"""
        self.status = status
        self.current_room = room
        self.save(update_fields=['status', 'current_room', 'last_seen'])
    
    def set_typing(self, is_typing, room=None):
        """Set typing status"""
        self.is_typing = is_typing
        self.current_room = room
        self.save(update_fields=['is_typing', 'current_room', 'last_seen'])
