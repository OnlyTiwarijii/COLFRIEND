'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  Bookmark, 
  MoreHorizontal,
  Filter,
  Search,
  Plus,
  Play,
  Download,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatRelativeTime } from '@/lib/utils';
import UploadModal from './UploadModal';

interface Post {
  _id: string;
  author: {
    _id: string;
    name: string;
    avatar: string;
    role: string;
  };
  title: string;
  content: string;
  type: string;
  media?: Array<{
    url: string;
    type: string;
    thumbnail?: string;
    filename?: string;
  }>;
  tags: string[];
  category: string;
  likes: Array<{ user: string }>;
  comments: Array<{
    _id: string;
    user: { name: string; avatar: string };
    content: string;
    createdAt: string;
  }>;
  createdAt: string;
  likeCount: number;
  commentCount: number;
}

const Feed: React.FC = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [savedPosts, setSavedPosts] = useState<Set<string>>(new Set());
  const [showUploadModal, setShowUploadModal] = useState(false);

  const categories = [
    { id: 'all', label: 'All Posts' },
    { id: 'academic', label: 'Academic' },
    { id: 'career', label: 'Career' },
    { id: 'motivational', label: 'Motivational' },
    { id: 'study-tips', label: 'Study Tips' },
    { id: 'college-info', label: 'College Info' },
    { id: 'reels', label: 'Reels & Videos' }
  ];

  useEffect(() => {
    fetchPosts();
  }, [selectedCategory, searchTerm]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      // Mock data for now - replace with actual API call
      const mockPosts: Post[] = [
        {
          _id: '1',
          author: {
            _id: '1',
            name: 'Dr. Sarah Johnson',
            avatar: '',
            role: 'teacher'
          },
          title: 'Effective Study Techniques for Final Exams',
          content: 'Here are some proven study techniques that can help you ace your final exams. The key is to start early and maintain consistency...',
          type: 'text',
          tags: ['study-tips', 'exams', 'academic'],
          category: 'academic',
          likes: [{ user: 'user1' }, { user: 'user2' }],
          comments: [
            {
              _id: '1',
              user: { name: 'John Doe', avatar: '' },
              content: 'Great tips! Thanks for sharing.',
              createdAt: new Date().toISOString()
            }
          ],
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          likeCount: 2,
          commentCount: 1
        },
        {
          _id: '2',
          author: {
            _id: '2',
            name: 'Alex Chen',
            avatar: '',
            role: 'influencer'
          },
          title: 'Career Paths in Computer Science',
          content: 'Computer Science offers numerous career opportunities. Let me break down the most popular paths and what you need to know...',
          type: 'text',
          tags: ['career', 'computer-science', 'guidance'],
          category: 'career',
          likes: [{ user: 'user3' }],
          comments: [],
          createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          likeCount: 1,
          commentCount: 0
        },
        {
          _id: '3',
          author: {
            _id: '3',
            name: 'Priya Sharma',
            avatar: '',
            role: 'influencer'
          },
          title: 'Quick Math Tricks for Competitive Exams',
          content: 'Learn these amazing math shortcuts that will save you time in your competitive exams! 🧮✨',
          type: 'video',
          media: [{
            url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
            type: 'video',
            thumbnail: 'https://via.placeholder.com/400x600/4F46E5/FFFFFF?text=Math+Tricks'
          }],
          tags: ['math', 'tricks', 'competitive-exams', 'study-tips'],
          category: 'reels',
          likes: [{ user: 'user4' }, { user: 'user5' }, { user: 'user6' }],
          comments: [
            {
              _id: '2',
              user: { name: 'Rahul Kumar', avatar: '' },
              content: 'This is so helpful! Thank you! 🙏',
              createdAt: new Date().toISOString()
            }
          ],
          createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          likeCount: 3,
          commentCount: 1
        },
        {
          _id: '4',
          author: {
            _id: '4',
            name: 'Dr. Michael Brown',
            avatar: '',
            role: 'teacher'
          },
          title: 'Physics Concepts Explained in 60 Seconds',
          content: 'Understanding Newton\'s Laws made simple! Watch this quick explanation. 🚀',
          type: 'video',
          media: [{
            url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4',
            type: 'video',
            thumbnail: 'https://via.placeholder.com/400x600/059669/FFFFFF?text=Physics+Concepts'
          }],
          tags: ['physics', 'newton-laws', 'science', 'education'],
          category: 'reels',
          likes: [{ user: 'user7' }, { user: 'user8' }],
          comments: [],
          createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          likeCount: 2,
          commentCount: 0
        },
        {
          _id: '5',
          author: {
            _id: '5',
            name: 'Sneha Reddy',
            avatar: '',
            role: 'student'
          },
          title: 'My Daily Study Routine',
          content: 'Sharing my productive study routine that helped me score 95% in boards! 📚',
          type: 'video',
          media: [{
            url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_5mb.mp4',
            type: 'video',
            thumbnail: 'https://via.placeholder.com/400x600/DC2626/FFFFFF?text=Study+Routine'
          }],
          tags: ['study-routine', 'productivity', 'motivation', 'boards'],
          category: 'reels',
          likes: [{ user: 'user9' }, { user: 'user10' }, { user: 'user11' }, { user: 'user12' }],
          comments: [
            {
              _id: '3',
              user: { name: 'Amit Singh', avatar: '' },
              content: 'Inspiring! Will try this routine.',
              createdAt: new Date().toISOString()
            },
            {
              _id: '4',
              user: { name: 'Kavya Patel', avatar: '' },
              content: 'Amazing tips! 👏',
              createdAt: new Date().toISOString()
            }
          ],
          createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          likeCount: 4,
          commentCount: 2
        },
        {
          _id: '6',
          author: {
            _id: '6',
            name: 'Anonymous Student',
            avatar: '',
            role: 'student'
          },
          title: 'Calculus Integration Formulas',
          content: 'Comprehensive notes on integration techniques and formulas for calculus. Perfect for exam preparation! 📚',
          type: 'document',
          media: [{
            url: 'https://example.com/calculus-notes.pdf',
            type: 'document',
            filename: 'Calculus_Integration_Formulas.pdf'
          }],
          tags: ['calculus', 'integration', 'formulas', 'study-notes'],
          category: 'notes',
          likes: [{ user: 'user13' }, { user: 'user14' }, { user: 'user15' }],
          comments: [
            {
              _id: '5',
              user: { name: 'Study Buddy', avatar: '' },
              content: 'Thanks for sharing! Very helpful notes.',
              createdAt: new Date().toISOString()
            }
          ],
          createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
          likeCount: 3,
          commentCount: 1
        },
        {
          _id: '7',
          author: {
            _id: '7',
            name: 'Dr. Emily Watson',
            avatar: '',
            role: 'teacher'
          },
          title: 'Organic Chemistry Reaction Mechanisms',
          content: 'Detailed explanation of organic chemistry reaction mechanisms with examples and practice problems.',
          type: 'document',
          media: [{
            url: 'https://example.com/org-chem-notes.pdf',
            type: 'document',
            filename: 'Organic_Chemistry_Mechanisms.pdf'
          }],
          tags: ['chemistry', 'organic-chemistry', 'reactions', 'mechanisms'],
          category: 'academic',
          likes: [{ user: 'user16' }, { user: 'user17' }],
          comments: [],
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          likeCount: 2,
          commentCount: 0
        }
      ];

      setPosts(mockPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      // Toggle like status
      const newLikedPosts = new Set(likedPosts);
      if (likedPosts.has(postId)) {
        newLikedPosts.delete(postId);
      } else {
        newLikedPosts.add(postId);
      }
      setLikedPosts(newLikedPosts);

      // Update post like count
      setPosts(posts.map(post => {
        if (post._id === postId) {
          const isLiked = likedPosts.has(postId);
          return {
            ...post,
            likeCount: isLiked ? post.likeCount - 1 : post.likeCount + 1
          };
        }
        return post;
      }));

      // API call would go here
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleSave = async (postId: string) => {
    try {
      const newSavedPosts = new Set(savedPosts);
      if (savedPosts.has(postId)) {
        newSavedPosts.delete(postId);
      } else {
        newSavedPosts.add(postId);
      }
      setSavedPosts(newSavedPosts);

      // API call would go here
    } catch (error) {
      console.error('Error saving post:', error);
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchesCategory = selectedCategory === 'all' || 
      (selectedCategory === 'reels' ? post.type === 'video' : post.category === selectedCategory);
    const matchesSearch = searchTerm === '' || 
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading posts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Educational Feed</h1>
          <Button 
            onClick={() => setShowUploadModal(true)}
            className="flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Post
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search posts, tags, or content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Posts */}
      <div className="space-y-6">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <MessageCircle className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No posts found</h3>
            <p className="text-gray-600">
              {searchTerm || selectedCategory !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Be the first to share educational content!'
              }
            </p>
          </div>
        ) : (
          filteredPosts.map((post) => (
            <div key={post._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              {/* Post Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium">
                      {post.author.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{post.author.name}</h3>
                      {post.type === 'video' && (
                        <span className="bg-red-500 text-white px-2 py-0.5 rounded-full text-xs font-medium">
                          REEL
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 capitalize">
                      {post.author.role} • {formatRelativeTime(post.createdAt)}
                    </p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-gray-600">
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              </div>

              {/* Post Content */}
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">{post.title}</h2>
                <p className="text-gray-700 leading-relaxed">{post.content}</p>
                
                {/* Video/Reel Content */}
                {post.type === 'video' && post.media && post.media.length > 0 && (
                  <div className="mt-4">
                    <div className="relative bg-black rounded-lg overflow-hidden group cursor-pointer">
                      <video
                        className="w-full h-auto max-h-96 object-cover"
                        controls
                        poster={post.media[0].thumbnail}
                        preload="metadata"
                      >
                        <source src={post.media[0].url} type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>
                      {/* Reel Badge */}
                      <div className="absolute top-3 right-3">
                        <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                          REEL
                        </span>
                      </div>
                      {/* Play Button Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="bg-white bg-opacity-90 rounded-full p-3">
                          <Play className="w-8 h-8 text-gray-800 fill-current" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Document/Notes Content */}
                {post.type === 'document' && post.media && post.media.length > 0 && (
                  <div className="mt-4">
                    <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">Study Notes</h4>
                            <p className="text-sm text-gray-600">
                              {post.media[0].filename || 'Document'}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            // Download functionality
                            if (post.media && post.media.length > 0) {
                              const link = document.createElement('a');
                              link.href = post.media[0].url;
                              link.download = post.media[0].filename || 'study-notes';
                              link.click();
                            }
                          }}
                          className="flex items-center"
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Image Content */}
                {post.type === 'image' && post.media && post.media.length > 0 && (
                  <div className="mt-4">
                    <div className="relative rounded-lg overflow-hidden">
                      <img
                        src={post.media[0].url}
                        alt={post.title}
                        className="w-full h-auto max-h-96 object-cover"
                      />
                    </div>
                  </div>
                )}
                
                {/* Tags */}
                {post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {post.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Post Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-6">
                  <button
                    onClick={() => handleLike(post._id)}
                    className={`flex items-center space-x-2 ${
                      likedPosts.has(post._id) ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${likedPosts.has(post._id) ? 'fill-current' : ''}`} />
                    <span className="text-sm">{post.likeCount}</span>
                  </button>
                  
                  <button className="flex items-center space-x-2 text-gray-400 hover:text-blue-500">
                    <MessageCircle className="w-5 h-5" />
                    <span className="text-sm">{post.commentCount}</span>
                  </button>
                  
                  <button className="flex items-center space-x-2 text-gray-400 hover:text-green-500">
                    <Share2 className="w-5 h-5" />
                    <span className="text-sm">Share</span>
                  </button>
                </div>
                
                <button
                  onClick={() => handleSave(post._id)}
                  className={`${
                    savedPosts.has(post._id) ? 'text-green-500' : 'text-gray-400 hover:text-green-500'
                  }`}
                >
                  <Bookmark className={`w-5 h-5 ${savedPosts.has(post._id) ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload Modal */}
      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={async (uploadData) => {
          // Handle upload logic here
          console.log('Upload data:', uploadData);
          // For now, just refresh the posts
          fetchPosts();
        }}
      />
    </div>
  );
};

export default Feed;
