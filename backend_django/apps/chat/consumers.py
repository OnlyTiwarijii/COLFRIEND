import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from .models import ChatRoom, Message, UserPresence, ChatNotification

User = get_user_model()


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.room_group_name = f'chat_{self.room_id}'
        
        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()
        
        # Update user presence
        if self.scope['user'].is_authenticated:
            await self.update_presence('online', self.room_id)
    
    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
        
        # Update user presence
        if self.scope['user'].is_authenticated:
            await self.update_presence('offline')
    
    async def receive(self, text_data):
        text_data_json = json.loads(text_data)
        message_type = text_data_json.get('type')
        
        if message_type == 'chat_message':
            await self.handle_chat_message(text_data_json)
        elif message_type == 'typing':
            await self.handle_typing(text_data_json)
        elif message_type == 'stop_typing':
            await self.handle_stop_typing(text_data_json)
        elif message_type == 'message_read':
            await self.handle_message_read(text_data_json)
    
    async def handle_chat_message(self, data):
        content = data.get('content')
        message_type = data.get('message_type', 'text')
        attachment = data.get('attachment')
        
        if content:
            # Save message to database
            message = await self.save_message(content, message_type, attachment)
            
            # Send message to room group
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'chat_message',
                    'message': {
                        'id': message.id,
                        'content': message.content,
                        'message_type': message.message_type,
                        'sender_name': message.sender.get_full_name(),
                        'sender_avatar': message.sender.avatar.url if message.sender.avatar else None,
                        'created_at': message.created_at.isoformat(),
                        'attachment': message.attachment.url if message.attachment else None,
                        'attachment_name': message.attachment_name,
                    }
                }
            )
    
    async def handle_typing(self, data):
        # Broadcast typing status to room group
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'typing',
                'user_name': self.scope['user'].get_full_name(),
                'user_id': self.scope['user'].id,
            }
        )
    
    async def handle_stop_typing(self, data):
        # Broadcast stop typing status to room group
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'stop_typing',
                'user_name': self.scope['user'].get_full_name(),
                'user_id': self.scope['user'].id,
            }
        )
    
    async def handle_message_read(self, data):
        message_id = data.get('message_id')
        if message_id:
            await self.mark_message_read(message_id)
    
    # WebSocket event handlers
    async def chat_message(self, event):
        message = event['message']
        
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'chat_message',
            'message': message
        }))
    
    async def typing(self, event):
        # Send typing status to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'typing',
            'user_name': event['user_name'],
            'user_id': event['user_id'],
        }))
    
    async def stop_typing(self, event):
        # Send stop typing status to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'stop_typing',
            'user_name': event['user_name'],
            'user_id': event['user_id'],
        }))
    
    # Database operations
    @database_sync_to_async
    def save_message(self, content, message_type, attachment=None):
        room = ChatRoom.objects.get(id=self.room_id)
        message = Message.objects.create(
            room=room,
            sender=self.scope['user'],
            content=content,
            message_type=message_type,
            attachment=attachment
        )
        return message
    
    @database_sync_to_async
    def mark_message_read(self, message_id):
        try:
            message = Message.objects.get(id=message_id)
            message.mark_as_read(self.scope['user'])
        except Message.DoesNotExist:
            pass
    
    @database_sync_to_async
    def update_presence(self, status, room_id=None):
        room = None
        if room_id:
            try:
                room = ChatRoom.objects.get(id=room_id)
            except ChatRoom.DoesNotExist:
                pass
        
        presence, created = UserPresence.objects.get_or_create(user=self.scope['user'])
        presence.update_status(status, room)


class NotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user_id = self.scope['user'].id
        self.notification_group_name = f'notifications_{self.user_id}'
        
        # Join notification group
        await self.channel_layer.group_add(
            self.notification_group_name,
            self.channel_name
        )
        
        await self.accept()
    
    async def disconnect(self, close_code):
        # Leave notification group
        await self.channel_layer.group_discard(
            self.notification_group_name,
            self.channel_name
        )
    
    async def receive(self, text_data):
        text_data_json = json.loads(text_data)
        message_type = text_data_json.get('type')
        
        if message_type == 'mark_notification_read':
            notification_id = text_data_json.get('notification_id')
            if notification_id:
                await self.mark_notification_read(notification_id)
    
    # WebSocket event handlers
    async def notification(self, event):
        # Send notification to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'notification',
            'notification': event['notification']
        }))
    
    # Database operations
    @database_sync_to_async
    def mark_notification_read(self, notification_id):
        try:
            notification = ChatNotification.objects.get(
                id=notification_id,
                user=self.scope['user']
            )
            notification.mark_as_read()
        except ChatNotification.DoesNotExist:
            pass
