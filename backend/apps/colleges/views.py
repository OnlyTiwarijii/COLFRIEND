from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Q, Avg, Count
from django.shortcuts import get_object_or_404
from .models import College, Program
from .serializers import (
    CollegeSerializer, CollegeListSerializer, CollegeCreateSerializer,
    ProgramSerializer, ProgramCreateSerializer
)


class CollegeListCreateView(generics.ListCreateAPIView):
    """List and create colleges"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CollegeCreateSerializer
        return CollegeListSerializer
    
    def get_queryset(self):
        queryset = College.objects.filter(is_active=True)
        
        # Filter by country
        country = self.request.query_params.get('country')
        if country:
            queryset = queryset.filter(country__icontains=country)
        
        # Filter by state
        state = self.request.query_params.get('state')
        if state:
            queryset = queryset.filter(state__icontains=state)
        
        # Filter by college type
        college_type = self.request.query_params.get('type')
        if college_type:
            queryset = queryset.filter(college_type=college_type)
        
        # Filter by rating
        min_rating = self.request.query_params.get('min_rating')
        if min_rating:
            queryset = queryset.filter(rating__gte=min_rating)
        
        # Filter by acceptance rate
        max_acceptance_rate = self.request.query_params.get('max_acceptance_rate')
        if max_acceptance_rate:
            queryset = queryset.filter(acceptance_rate__lte=max_acceptance_rate)
        
        # Search functionality
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(short_name__icontains=search) |
                Q(city__icontains=search) |
                Q(state__icontains=search) |
                Q(country__icontains=search)
            )
        
        # Ordering
        ordering = self.request.query_params.get('ordering', 'name')
        if ordering in ['name', '-name', 'ranking', '-ranking', 'rating', '-rating']:
            queryset = queryset.order_by(ordering)
        
        return queryset


class CollegeDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, and delete colleges"""
    queryset = College.objects.all()
    serializer_class = CollegeSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return CollegeCreateSerializer
        return CollegeSerializer


class ProgramListCreateView(generics.ListCreateAPIView):
    """List and create programs for a specific college"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ProgramCreateSerializer
        return ProgramSerializer
    
    def get_queryset(self):
        college_id = self.kwargs['college_id']
        college = get_object_or_404(College, id=college_id)
        queryset = Program.objects.filter(college=college, is_active=True)
        
        # Filter by degree type
        degree_type = self.request.query_params.get('degree_type')
        if degree_type:
            queryset = queryset.filter(degree_type=degree_type)
        
        # Filter by department
        department = self.request.query_params.get('department')
        if department:
            queryset = queryset.filter(department__icontains=department)
        
        # Filter by online programs
        is_online = self.request.query_params.get('is_online')
        if is_online is not None:
            queryset = queryset.filter(is_online=is_online.lower() == 'true')
        
        # Search functionality
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search) |
                Q(department__icontains=search)
            )
        
        return queryset
    
    def perform_create(self, serializer):
        college_id = self.kwargs['college_id']
        college = get_object_or_404(College, id=college_id)
        serializer.save(college=college)


class ProgramDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, and delete programs"""
    queryset = Program.objects.all()
    serializer_class = ProgramSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return ProgramCreateSerializer
        return ProgramSerializer


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def college_stats(request):
    """Get college statistics"""
    total_colleges = College.objects.filter(is_active=True).count()
    total_programs = Program.objects.filter(is_active=True).count()
    
    # Average statistics
    avg_rating = College.objects.filter(is_active=True, rating__isnull=False).aggregate(
        avg_rating=Avg('rating')
    )['avg_rating']
    
    avg_acceptance_rate = College.objects.filter(is_active=True, acceptance_rate__isnull=False).aggregate(
        avg_acceptance_rate=Avg('acceptance_rate')
    )['avg_acceptance_rate']
    
    # College type distribution
    college_types = College.objects.filter(is_active=True).values('college_type').annotate(
        count=Count('id')
    ).order_by('-count')
    
    # Top rated colleges
    top_colleges = College.objects.filter(
        is_active=True, 
        rating__isnull=False
    ).order_by('-rating')[:5]
    
    return Response({
        'success': True,
        'data': {
            'total_colleges': total_colleges,
            'total_programs': total_programs,
            'average_rating': round(avg_rating, 2) if avg_rating else None,
            'average_acceptance_rate': round(avg_acceptance_rate, 2) if avg_acceptance_rate else None,
            'college_type_distribution': list(college_types),
            'top_colleges': CollegeListSerializer(top_colleges, many=True).data
        }
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def search_colleges(request):
    """Advanced college search"""
    query = request.query_params.get('q', '')
    country = request.query_params.get('country', '')
    state = request.query_params.get('state', '')
    college_type = request.query_params.get('type', '')
    min_rating = request.query_params.get('min_rating')
    max_acceptance_rate = request.query_params.get('max_acceptance_rate')
    
    queryset = College.objects.filter(is_active=True)
    
    if query:
        queryset = queryset.filter(
            Q(name__icontains=query) |
            Q(short_name__icontains=query) |
            Q(city__icontains=query) |
            Q(state__icontains=query) |
            Q(country__icontains=query) |
            Q(description__icontains=query)
        )
    
    if country:
        queryset = queryset.filter(country__icontains=country)
    
    if state:
        queryset = queryset.filter(state__icontains=state)
    
    if college_type:
        queryset = queryset.filter(college_type=college_type)
    
    if min_rating:
        try:
            queryset = queryset.filter(rating__gte=float(min_rating))
        except ValueError:
            pass
    
    if max_acceptance_rate:
        try:
            queryset = queryset.filter(acceptance_rate__lte=float(max_acceptance_rate))
        except ValueError:
            pass
    
    # Limit results
    limit = int(request.query_params.get('limit', 20))
    queryset = queryset[:limit]
    
    serializer = CollegeListSerializer(queryset, many=True)
    
    return Response({
        'success': True,
        'data': serializer.data,
        'count': queryset.count()
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def college_programs(request, college_id):
    """Get all programs for a specific college"""
    college = get_object_or_404(College, id=college_id)
    programs = Program.objects.filter(college=college, is_active=True)
    
    # Filter by degree type
    degree_type = request.query_params.get('degree_type')
    if degree_type:
        programs = programs.filter(degree_type=degree_type)
    
    # Filter by department
    department = request.query_params.get('department')
    if department:
        programs = programs.filter(department__icontains=department)
    
    serializer = ProgramSerializer(programs, many=True)
    
    return Response({
        'success': True,
        'data': serializer.data,
        'college': CollegeListSerializer(college).data
    })
