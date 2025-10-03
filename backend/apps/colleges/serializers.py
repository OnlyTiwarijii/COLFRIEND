from rest_framework import serializers
from .models import College, Program


class ProgramSerializer(serializers.ModelSerializer):
    duration_display = serializers.ReadOnlyField()
    graduation_rate_display = serializers.ReadOnlyField()
    job_placement_rate_display = serializers.ReadOnlyField()
    
    class Meta:
        model = Program
        fields = [
            'id', 'name', 'degree_type', 'department', 'description',
            'duration_years', 'duration_display', 'credits_required',
            'is_online', 'is_part_time', 'min_gpa', 'min_sat', 'min_act',
            'enrollment', 'graduation_rate', 'graduation_rate_display',
            'average_salary', 'job_placement_rate', 'job_placement_rate_display',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class CollegeSerializer(serializers.ModelSerializer):
    full_location = serializers.ReadOnlyField()
    acceptance_rate_display = serializers.ReadOnlyField()
    tuition_in_state_display = serializers.SerializerMethodField()
    tuition_out_state_display = serializers.SerializerMethodField()
    programs = ProgramSerializer(many=True, read_only=True)
    
    class Meta:
        model = College
        fields = [
            'id', 'name', 'short_name', 'description', 'country', 'state',
            'city', 'address', 'postal_code', 'full_location', 'website',
            'email', 'phone', 'established_year', 'college_type', 'ranking',
            'rating', 'acceptance_rate', 'acceptance_rate_display',
            'average_sat', 'average_act', 'average_gpa', 'tuition_in_state',
            'tuition_out_state', 'tuition_in_state_display', 'tuition_out_state_display',
            'room_board', 'programs', 'popular_majors', 'logo', 'cover_image',
            'gallery', 'social_media', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_tuition_in_state_display(self, obj):
        return obj.get_tuition_display(in_state=True)
    
    def get_tuition_out_state_display(self, obj):
        return obj.get_tuition_display(in_state=False)


class CollegeListSerializer(serializers.ModelSerializer):
    """Simplified serializer for college lists"""
    full_location = serializers.ReadOnlyField()
    acceptance_rate_display = serializers.ReadOnlyField()
    
    class Meta:
        model = College
        fields = [
            'id', 'name', 'short_name', 'full_location', 'college_type',
            'ranking', 'rating', 'acceptance_rate_display', 'logo',
            'is_active'
        ]


class CollegeCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating colleges"""
    class Meta:
        model = College
        fields = [
            'name', 'short_name', 'description', 'country', 'state',
            'city', 'address', 'postal_code', 'website', 'email', 'phone',
            'established_year', 'college_type', 'ranking', 'rating',
            'acceptance_rate', 'average_sat', 'average_act', 'average_gpa',
            'tuition_in_state', 'tuition_out_state', 'room_board',
            'programs', 'popular_majors', 'logo', 'cover_image',
            'gallery', 'social_media'
        ]
    
    def create(self, validated_data):
        # Set is_active to True by default
        validated_data['is_active'] = True
        return super().create(validated_data)


class ProgramCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating programs"""
    class Meta:
        model = Program
        fields = [
            'name', 'degree_type', 'department', 'description',
            'duration_years', 'credits_required', 'is_online', 'is_part_time',
            'min_gpa', 'min_sat', 'min_act', 'enrollment', 'graduation_rate',
            'average_salary', 'job_placement_rate'
        ]
    
    def create(self, validated_data):
        # Set is_active to True by default
        validated_data['is_active'] = True
        return super().create(validated_data)
