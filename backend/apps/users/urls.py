from django.urls import path
from . import views

urlpatterns = [
    # User Search and Profiles
    path('search/', views.UserSearchView.as_view(), name='user_search'),
    path('<int:pk>/', views.UserDetailView.as_view(), name='user_detail'),
    path('connections/', views.UserConnectionsView.as_view(), name='user_connections'),
    
    # User Statistics and Activity
    path('<int:user_id>/stats/', views.user_stats, name='user_stats'),
    path('<int:user_id>/activity/', views.user_activity, name='user_activity'),
    path('recommendations/', views.user_recommendations, name='user_recommendations'),
    
    # Connection Management
    path('<int:user_id>/connect/', views.send_connection_request, name='send_connection_request'),
    path('<int:user_id>/accept/', views.accept_connection_request, name='accept_connection_request'),
    path('<int:user_id>/reject/', views.reject_connection_request, name='reject_connection_request'),
    path('<int:user_id>/disconnect/', views.remove_connection, name='remove_connection'),
    
    # Online Users
    path('online/', views.online_users, name='online_users'),
]
