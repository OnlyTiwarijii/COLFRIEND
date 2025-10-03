from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import ChatRoom, Message, MessageReaction, ChatNotification, UserPresence

User = get_user_model()


class UserPresenceSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    
    class Meta:
        model = UserPresence
        fields = ['status', 'last_seen', 'is_typing', 'user_name']
    
    def get_user_name(self, obj):
        return obj.user.get_full_name()


class MessageReactionSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    
    class Meta:
        model = MessageReaction
        fields = ['id', 'reaction_type', 'user_name', 'created_at']
    
    def get_user_name(self, obj):
        return obj.user.get_full_name()


class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.SerializerMethodField()
    sender_avatar = serializers.SerializerMethodField()
    reactions = MessageReactionSerializer(many=True, read_only=True)
    is_read = serializers.SerializerMethodField()
    
    class Meta:
        model = Message
        fields = [
            'id', 'content', 'message_type', 'sender_name', 'sender_avatar',
            'attachment', 'attachment_name', 'attachment_size', 'is_edited',
            'edited_at', 'is_deleted', 'deleted_at', 'reactions', 'is_read',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_sender_name(self, obj):
        return obj.sender.get_full_name()
    
    def get_sender_avatar(self, obj):
        return obj.sender.avatar.url if obj.sender.avatar else None
    
    def get_is_read(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.is_read_by(request.user)
        return False


class MessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ['content', 'message_type', 'attachment']
    
    def create(self, validated_data):
        validated_data['sender'] = self.context['request'].user
        validated_data['room'] = self.context['room']
        return super().create(validated_data)


class ChatRoomSerializer(serializers.ModelSerializer):
    participants = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    is_online = serializers.SerializerMethodField()
    
    class Meta:
        model = ChatRoom
        fields = [
            'id', 'name', 'room_type', 'description', 'participants',
            'is_private', 'max_participants', 'last_message', 'unread_count',
            'is_online', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_participants(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            # Return all participants except current user
            participants = obj.participants.exclude(id=request.user.id)
            return [
                {
                    'id': p.id,
                    'name': p.get_full_name(),
                    'avatar': p.avatar.url if p.avatar else None,
                    'role': p.role,
                    'is_online': getattr(p.presence, 'status', 'offline') == 'online'
                }
                for p in participants
            ]
        return []
    
    def get_last_message(self, obj):
        last_msg = obj.messages.filter(is_deleted=False).last()
        if last_msg:
            return {
                'id': last_msg.id,
                'content': last_msg.content[:100] + '...' if len(last_msg.content) > 100 else last_msg.content,
                'sender_name': last_msg.sender.get_full_name(),
                'message_type': last_msg.message_type,
                'created_at': last_msg.created_at
            }
        return None
    
    def get_unread_count(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.messages.filter(
                is_deleted=False,
                read_by__isnull=True
            ).exclude(sender=request.user).count()
        return 0
    
    def get_is_online(self, obj):
        # Check if any participant is online
        return any(
            getattr(p.presence, 'status', 'offline') == 'online'
            for p in obj.participants.all()
        )


class ChatRoomCreateSerializer(serializers.ModelSerializer):
    participant_ids = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False
    )
    
    class Meta:
        model = ChatRoom
        fields = ['name', 'room_type', 'description', 'is_private', 'max_participants', 'participant_ids']
    
    def create(self, validated_data):
        participant_ids = validated_data.pop('participant_ids', [])
        room = ChatRoom.objects.create(**validated_data)
        
        # Add creator as participant
        room.participants.add(self.context['request'].user)
        
        # Add other participants
        if participant_ids:
            participants = User.objects.filter(id__in=participant_ids)
            room.participants.add(*participants)
        
        return room


class ChatNotificationSerializer(serializers.ModelSerializer):
    room_name = serializers.SerializerMethodField()
    sender_name = serializers.SerializerMethodField()
    
    class Meta:
        model = ChatNotification
        fields = [
            'id', 'room_name', 'sender_name', 'notification_type',
            'title', 'content', 'is_read', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_room_name(self, obj):
        return obj.room.name or f"Chat Room {obj.room.id}"
    
    def get_sender_name(self, obj):
        if obj.message:
            return obj.message.sender.get_full_name()
        return "System"


class MessageReactionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessageReaction
        fields = ['reaction_type']
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['message'] = self.context['message']
        return super().create(validated_data)
