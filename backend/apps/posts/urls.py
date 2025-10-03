from django.urls import path
from . import views

urlpatterns = [
    # Posts
    path('', views.PostListCreateView.as_view(), name='post_list_create'),
    path('<int:pk>/', views.PostDetailView.as_view(), name='post_detail'),
    path('<int:post_id>/like/', views.like_post, name='like_post'),
    path('<int:post_id>/save/', views.save_post, name='save_post'),
    path('<int:post_id>/comments/', views.add_comment, name='add_comment'),
    path('comments/<int:comment_id>/', views.delete_comment, name='delete_comment'),
    
    # Anonymous Groups
    path('groups/', views.AnonymousGroupListCreateView.as_view(), name='group_list_create'),
    path('groups/<int:pk>/', views.AnonymousGroupDetailView.as_view(), name='group_detail'),
    path('groups/<int:group_id>/join/', views.join_group, name='join_group'),
    path('groups/<int:group_id>/leave/', views.leave_group, name='leave_group'),
    
    # Group Messages
    path('groups/<int:group_id>/messages/', views.GroupMessageListCreateView.as_view(), name='group_messages'),
    path('messages/<int:message_id>/like/', views.like_group_message, name='like_group_message'),
]
