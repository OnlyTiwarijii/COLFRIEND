from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinLengthValidator, MaxLengthValidator

User = get_user_model()


class Post(models.Model):
    """
    Post model for educational content
    """
    POST_TYPES = [
        ('text', 'Text'),
        ('image', 'Image'),
        ('video', 'Video'),
        ('document', 'Document'),
    ]
    
    CATEGORIES = [
        ('academic', 'Academic'),
        ('career', 'Career Guidance'),
        ('motivational', 'Motivational'),
        ('study-tips', 'Study Tips'),
        ('college-info', 'College Information'),
        ('notes', 'Study Notes'),
        ('reels', 'Educational Reels'),
        ('general', 'General'),
    ]
    
    VISIBILITY_CHOICES = [
        ('public', 'Public'),
        ('friends', 'Friends Only'),
        ('private', 'Private'),
    ]
    
    # Basic fields
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='posts')
    title = models.CharField(max_length=200, validators=[MinLengthValidator(5), MaxLengthValidator(200)])
    content = models.TextField(validators=[MinLengthValidator(10)])
    post_type = models.CharField(max_length=20, choices=POST_TYPES, default='text')
    category = models.CharField(max_length=50, choices=CATEGORIES, default='general')
    
    # Subject and tags
    subject = models.CharField(max_length=100, blank=True, null=True)
    tags = models.JSONField(default=list, blank=True)
    
    # Visibility and privacy
    visibility = models.CharField(max_length=20, choices=VISIBILITY_CHOICES, default='public')
    is_anonymous = models.BooleanField(default=False)
    anonymous_group_name = models.CharField(max_length=100, blank=True, null=True)
    
    # Engagement metrics
    likes = models.ManyToManyField(User, related_name='liked_posts', blank=True)
    saves = models.ManyToManyField(User, related_name='saved_posts', blank=True)
    like_count = models.PositiveIntegerField(default=0)
    comment_count = models.PositiveIntegerField(default=0)
    view_count = models.PositiveIntegerField(default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'posts'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['author', 'created_at']),
            models.Index(fields=['category', 'created_at']),
            models.Index(fields=['post_type', 'created_at']),
            models.Index(fields=['visibility', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.title} by {self.author.get_full_name()}"
    
    def update_like_count(self):
        self.like_count = self.likes.count()
        self.save(update_fields=['like_count'])
    
    def update_comment_count(self):
        self.comment_count = self.comments.count()
        self.save(update_fields=['comment_count'])


class MediaFile(models.Model):
    """
    Media files associated with posts
    """
    MEDIA_TYPES = [
        ('image', 'Image'),
        ('video', 'Video'),
        ('document', 'Document'),
        ('audio', 'Audio'),
    ]
    
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='media')
    file = models.FileField(upload_to='posts/media/')
    file_type = models.CharField(max_length=20, choices=MEDIA_TYPES)
    filename = models.CharField(max_length=255, blank=True)
    file_size = models.PositiveIntegerField(null=True, blank=True)
    thumbnail = models.ImageField(upload_to='posts/thumbnails/', null=True, blank=True)
    duration = models.DurationField(null=True, blank=True)  # For video/audio
    width = models.PositiveIntegerField(null=True, blank=True)  # For images/videos
    height = models.PositiveIntegerField(null=True, blank=True)  # For images/videos
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'post_media'
        ordering = ['created_at']
    
    def __str__(self):
        return f"{self.filename} for {self.post.title}"


class Comment(models.Model):
    """
    Comments on posts
    """
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='comments')
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='comments')
    content = models.TextField(validators=[MinLengthValidator(1), MaxLengthValidator(1000)])
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='replies')
    is_anonymous = models.BooleanField(default=False)
    anonymous_name = models.CharField(max_length=50, blank=True, null=True)
    
    # Engagement
    likes = models.ManyToManyField(User, related_name='liked_comments', blank=True)
    like_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'post_comments'
        ordering = ['created_at']
        indexes = [
            models.Index(fields=['post', 'created_at']),
            models.Index(fields=['author', 'created_at']),
        ]
    
    def __str__(self):
        return f"Comment by {self.author.get_full_name()} on {self.post.title}"
    
    def update_like_count(self):
        self.like_count = self.likes.count()
        self.save(update_fields=['like_count'])


class AnonymousGroup(models.Model):
    """
    Anonymous study groups
    """
    name = models.CharField(max_length=100, validators=[MinLengthValidator(3), MaxLengthValidator(100)])
    description = models.TextField(validators=[MinLengthValidator(10), MaxLengthValidator(500)])
    subject = models.CharField(max_length=100)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_groups')
    
    # Group settings
    max_members = models.PositiveIntegerField(default=50)
    is_private = models.BooleanField(default=False)
    invite_code = models.CharField(max_length=20, unique=True, blank=True)
    
    # Members
    members = models.ManyToManyField(User, related_name='anonymous_groups', blank=True)
    member_count = models.PositiveIntegerField(default=0)
    
    # Tags and metadata
    tags = models.JSONField(default=list, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'anonymous_groups'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['subject', 'created_at']),
            models.Index(fields=['is_private', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.name} ({self.subject})"
    
    def update_member_count(self):
        self.member_count = self.members.count()
        self.save(update_fields=['member_count'])


class GroupMessage(models.Model):
    """
    Messages in anonymous groups
    """
    group = models.ForeignKey(AnonymousGroup, on_delete=models.CASCADE, related_name='messages')
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='group_messages')
    content = models.TextField(validators=[MinLengthValidator(1), MaxLengthValidator(1000)])
    is_anonymous = models.BooleanField(default=True)
    anonymous_name = models.CharField(max_length=50, blank=True, null=True)
    
    # Message metadata
    message_type = models.CharField(max_length=20, default='text', choices=[
        ('text', 'Text'),
        ('image', 'Image'),
        ('file', 'File'),
        ('system', 'System'),
    ])
    
    # Engagement
    likes = models.ManyToManyField(User, related_name='liked_group_messages', blank=True)
    like_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'group_messages'
        ordering = ['created_at']
        indexes = [
            models.Index(fields=['group', 'created_at']),
            models.Index(fields=['author', 'created_at']),
        ]
    
    def __str__(self):
        return f"Message in {self.group.name} by {self.anonymous_name or self.author.get_full_name()}"
    
    def update_like_count(self):
        self.like_count = self.likes.count()
        self.save(update_fields=['like_count'])
