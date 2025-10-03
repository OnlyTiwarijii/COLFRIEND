from django.urls import path
from . import views

urlpatterns = [
    # Colleges
    path('', views.CollegeListCreateView.as_view(), name='college_list_create'),
    path('<int:pk>/', views.CollegeDetailView.as_view(), name='college_detail'),
    path('stats/', views.college_stats, name='college_stats'),
    path('search/', views.search_colleges, name='search_colleges'),
    path('<int:college_id>/programs/', views.college_programs, name='college_programs'),
    
    # Programs
    path('<int:college_id>/programs/', views.ProgramListCreateView.as_view(), name='program_list_create'),
    path('programs/<int:pk>/', views.ProgramDetailView.as_view(), name='program_detail'),
]
