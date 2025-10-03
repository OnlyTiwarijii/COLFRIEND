from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Post, MediaFile, Comment, AnonymousGroup, GroupMessage

User = get_user_model()


class MediaFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = MediaFile
        fields = ['id', 'file', 'file_type', 'filename', 'file_size', 'thumbnail', 'duration', 'width', 'height']


class CommentSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    author_avatar = serializers.SerializerMethodField()
    
    class Meta:
        model = Comment
        fields = [
            'id', 'content', 'author_name', 'author_avatar', 'is_anonymous', 
            'anonymous_name', 'like_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'like_count']
    
    def get_author_name(self, obj):
        if obj.is_anonymous and obj.anonymous_name:
            return obj.anonymous_name
        return obj.author.get_full_name()
    
    def get_author_avatar(self, obj):
        if obj.is_anonymous:
            return None
        return obj.author.avatar.url if obj.author.avatar else None


class PostSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    author_avatar = serializers.SerializerMethodField()
    author_role = serializers.SerializerMethodField()
    media = MediaFileSerializer(many=True, read_only=True)
    comments = CommentSerializer(many=True, read_only=True)
    is_liked = serializers.SerializerMethodField()
    is_saved = serializers.SerializerMethodField()
    
    class Meta:
        model = Post
        fields = [
            'id', 'title', 'content', 'post_type', 'category', 'subject', 'tags',
            'visibility', 'is_anonymous', 'anonymous_group_name', 'author_name',
            'author_avatar', 'author_role', 'media', 'comments', 'like_count',
            'comment_count', 'view_count', 'is_liked', 'is_saved', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'like_count', 'comment_count', 'view_count']
    
    def get_author_name(self, obj):
        if obj.is_anonymous and obj.anonymous_group_name:
            return obj.anonymous_group_name
        return obj.author.get_full_name()
    
    def get_author_avatar(self, obj):
        if obj.is_anonymous:
            return None
        return obj.author.avatar.url if obj.author.avatar else None
    
    def get_author_role(self, obj):
        if obj.is_anonymous:
            return 'anonymous'
        return obj.author.role
    
    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.likes.filter(id=request.user.id).exists()
        return False
    
    def get_is_saved(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.saves.filter(id=request.user.id).exists()
        return False


class PostCreateSerializer(serializers.ModelSerializer):
    media_files = serializers.ListField(
        child=serializers.FileField(),
        write_only=True,
        required=False
    )
    
    class Meta:
        model = Post
        fields = [
            'title', 'content', 'post_type', 'category', 'subject', 'tags',
            'visibility', 'is_anonymous', 'anonymous_group_name', 'media_files'
        ]
    
    def create(self, validated_data):
        media_files = validated_data.pop('media_files', [])
        post = Post.objects.create(**validated_data)
        
        # Handle media files
        for file in media_files:
            MediaFile.objects.create(
                post=post,
                file=file,
                file_type=validated_data.get('post_type', 'image'),
                filename=file.name,
                file_size=file.size
            )
        
        return post


class AnonymousGroupSerializer(serializers.ModelSerializer):
    created_by_name = serializers.SerializerMethodField()
    member_count = serializers.ReadOnlyField()
    is_member = serializers.SerializerMethodField()
    
    class Meta:
        model = AnonymousGroup
        fields = [
            'id', 'name', 'description', 'subject', 'created_by_name',
            'max_members', 'is_private', 'member_count', 'is_member',
            'tags', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'member_count']
    
    def get_created_by_name(self, obj):
        return "Anonymous"
    
    def get_is_member(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.members.filter(id=request.user.id).exists()
        return False


class AnonymousGroupCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnonymousGroup
        fields = ['name', 'description', 'subject', 'max_members', 'is_private', 'tags']
    
    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class GroupMessageSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    author_avatar = serializers.SerializerMethodField()
    is_liked = serializers.SerializerMethodField()
    
    class Meta:
        model = GroupMessage
        fields = [
            'id', 'content', 'author_name', 'author_avatar', 'is_anonymous',
            'anonymous_name', 'message_type', 'like_count', 'is_liked',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'like_count']
    
    def get_author_name(self, obj):
        if obj.is_anonymous and obj.anonymous_name:
            return obj.anonymous_name
        return obj.author.get_full_name()
    
    def get_author_avatar(self, obj):
        if obj.is_anonymous:
            return None
        return obj.author.avatar.url if obj.author.avatar else None
    
    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.likes.filter(id=request.user.id).exists()
        return False


class GroupMessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = GroupMessage
        fields = ['content', 'is_anonymous', 'anonymous_name', 'message_type']
    
    def create(self, validated_data):
        validated_data['author'] = self.context['request'].user
        validated_data['group'] = self.context['group']
        return super().create(validated_data)
