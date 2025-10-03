from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class College(models.Model):
    """
    College/University model
    """
    name = models.CharField(max_length=200, unique=True)
    short_name = models.CharField(max_length=50, blank=True)
    description = models.TextField(blank=True)
    
    # Location
    country = models.CharField(max_length=100)
    state = models.CharField(max_length=100, blank=True)
    city = models.CharField(max_length=100)
    address = models.TextField(blank=True)
    postal_code = models.CharField(max_length=20, blank=True)
    
    # Contact Information
    website = models.URLField(blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    
    # Academic Information
    established_year = models.IntegerField(null=True, blank=True)
    college_type = models.CharField(max_length=50, choices=[
        ('public', 'Public'),
        ('private', 'Private'),
        ('community', 'Community College'),
        ('technical', 'Technical Institute'),
        ('research', 'Research University'),
    ], default='public')
    
    # Rankings and Ratings
    ranking = models.PositiveIntegerField(null=True, blank=True)
    rating = models.DecimalField(
        max_digits=3, 
        decimal_places=1, 
        null=True, 
        blank=True,
        validators=[MinValueValidator(0.0), MaxValueValidator(5.0)]
    )
    
    # Admission Information
    acceptance_rate = models.DecimalField(
        max_digits=5, 
        decimal_places=2, 
        null=True, 
        blank=True,
        validators=[MinValueValidator(0.0), MaxValueValidator(100.0)]
    )
    average_sat = models.PositiveIntegerField(null=True, blank=True)
    average_act = models.PositiveIntegerField(null=True, blank=True)
    average_gpa = models.DecimalField(
        max_digits=3, 
        decimal_places=2, 
        null=True, 
        blank=True,
        validators=[MinValueValidator(0.0), MaxValueValidator(4.0)]
    )
    
    # Financial Information
    tuition_in_state = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    tuition_out_state = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    room_board = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    
    # Programs and Majors
    programs = models.JSONField(default=list, blank=True)
    popular_majors = models.JSONField(default=list, blank=True)
    
    # Images and Media
    logo = models.ImageField(upload_to='colleges/logos/', null=True, blank=True)
    cover_image = models.ImageField(upload_to='colleges/covers/', null=True, blank=True)
    gallery = models.JSONField(default=list, blank=True)
    
    # Social Media
    social_media = models.JSONField(default=dict, blank=True)
    
    # Metadata
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'colleges'
        ordering = ['name']
        indexes = [
            models.Index(fields=['country', 'state']),
            models.Index(fields=['college_type']),
            models.Index(fields=['ranking']),
            models.Index(fields=['rating']),
        ]
    
    def __str__(self):
        return self.name
    
    @property
    def full_location(self):
        location_parts = [self.city]
        if self.state:
            location_parts.append(self.state)
        location_parts.append(self.country)
        return ', '.join(location_parts)
    
    def get_acceptance_rate_display(self):
        if self.acceptance_rate:
            return f"{self.acceptance_rate}%"
        return "Not available"
    
    def get_tuition_display(self, in_state=True):
        tuition = self.tuition_in_state if in_state else self.tuition_out_state
        if tuition:
            return f"${tuition:,.2f}"
        return "Not available"


class Program(models.Model):
    """
    Academic programs offered by colleges
    """
    DEGREE_TYPES = [
        ('associate', 'Associate'),
        ('bachelor', 'Bachelor'),
        ('master', 'Master'),
        ('doctorate', 'Doctorate'),
        ('certificate', 'Certificate'),
        ('diploma', 'Diploma'),
    ]
    
    college = models.ForeignKey(College, on_delete=models.CASCADE, related_name='program_list')
    name = models.CharField(max_length=200)
    degree_type = models.CharField(max_length=20, choices=DEGREE_TYPES)
    department = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)
    
    # Program Details
    duration_years = models.DecimalField(max_digits=3, decimal_places=1, null=True, blank=True)
    credits_required = models.PositiveIntegerField(null=True, blank=True)
    is_online = models.BooleanField(default=False)
    is_part_time = models.BooleanField(default=False)
    
    # Admission Requirements
    min_gpa = models.DecimalField(
        max_digits=3, 
        decimal_places=2, 
        null=True, 
        blank=True,
        validators=[MinValueValidator(0.0), MaxValueValidator(4.0)]
    )
    min_sat = models.PositiveIntegerField(null=True, blank=True)
    min_act = models.PositiveIntegerField(null=True, blank=True)
    
    # Program Statistics
    enrollment = models.PositiveIntegerField(null=True, blank=True)
    graduation_rate = models.DecimalField(
        max_digits=5, 
        decimal_places=2, 
        null=True, 
        blank=True,
        validators=[MinValueValidator(0.0), MaxValueValidator(100.0)]
    )
    
    # Career Information
    average_salary = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    job_placement_rate = models.DecimalField(
        max_digits=5, 
        decimal_places=2, 
        null=True, 
        blank=True,
        validators=[MinValueValidator(0.0), MaxValueValidator(100.0)]
    )
    
    # Metadata
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'programs'
        ordering = ['college', 'name']
        unique_together = ['college', 'name', 'degree_type']
        indexes = [
            models.Index(fields=['college', 'degree_type']),
            models.Index(fields=['name']),
            models.Index(fields=['department']),
        ]
    
    def __str__(self):
        return f"{self.name} - {self.college.name}"
    
    def get_duration_display(self):
        if self.duration_years:
            return f"{self.duration_years} years"
        return "Not specified"
    
    def get_graduation_rate_display(self):
        if self.graduation_rate:
            return f"{self.graduation_rate}%"
        return "Not available"
    
    def get_job_placement_rate_display(self):
        if self.job_placement_rate:
            return f"{self.job_placement_rate}%"
        return "Not available"
