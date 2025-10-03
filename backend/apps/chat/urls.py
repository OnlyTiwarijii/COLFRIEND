from django.urls import path
from . import views

urlpatterns = [
    # Chat Rooms
    path('rooms/', views.ChatRoomListCreateView.as_view(), name='room_list_create'),
    path('rooms/<int:pk>/', views.ChatRoomDetailView.as_view(), name='room_detail'),
    
    # Messages
    path('rooms/<int:room_id>/messages/', views.MessageListCreateView.as_view(), name='message_list_create'),
    path('messages/<int:pk>/', views.MessageDetailView.as_view(), name='message_detail'),
    path('messages/<int:message_id>/read/', views.mark_message_read, name='mark_message_read'),
    path('rooms/<int:room_id>/read/', views.mark_room_read, name='mark_room_read'),
    
    # Reactions
    path('messages/<int:message_id>/reactions/', views.add_reaction, name='add_reaction'),
    
    # Notifications
    path('notifications/', views.notifications, name='notifications'),
    path('notifications/<int:notification_id>/read/', views.mark_notification_read, name='mark_notification_read'),
    path('notifications/read-all/', views.mark_all_notifications_read, name='mark_all_notifications_read'),
    
    # Presence
    path('presence/', views.update_presence, name='update_presence'),
    path('typing/', views.set_typing, name='set_typing'),
    path('online-users/', views.online_users, name='online_users'),
]
