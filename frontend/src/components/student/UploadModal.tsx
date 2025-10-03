'use client';

import React, { useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  X, 
  Upload, 
  Video, 
  FileText, 
  Image, 
  Users, 
  BookOpen,
  Plus,
  FileDown,
  Eye,
  EyeOff
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (data: any) => void;
}

interface UploadData {
  title: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'document';
  category: string;
  subject?: string;
  tags: string[];
  visibility: 'public' | 'friends' | 'private';
  isAnonymous?: boolean;
  groupName?: string;
  files: File[];
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUpload }) => {
  const { user } = useAuth();
  const [uploadData, setUploadData] = useState<UploadData>({
    title: '',
    content: '',
    type: 'text',
    category: 'general',
    subject: '',
    tags: [],
    visibility: 'public',
    isAnonymous: false,
    groupName: '',
    files: []
  });
  const [tagInput, setTagInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = [
    { id: 'academic', label: 'Academic', roles: ['teacher', 'influencer', 'student'] },
    { id: 'career', label: 'Career Guidance', roles: ['teacher', 'influencer'] },
    { id: 'motivational', label: 'Motivational', roles: ['teacher', 'influencer'] },
    { id: 'study-tips', label: 'Study Tips', roles: ['teacher', 'influencer', 'student'] },
    { id: 'college-info', label: 'College Info', roles: ['teacher', 'influencer'] },
    { id: 'notes', label: 'Study Notes', roles: ['student'] },
    { id: 'reels', label: 'Educational Reels', roles: ['teacher', 'influencer'] }
  ];

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History',
    'Geography', 'Economics', 'Computer Science', 'Engineering', 'Medicine',
    'Business', 'Arts', 'Literature', 'Philosophy', 'Psychology', 'Other'
  ];

  const contentTypes = [
    { id: 'text', label: 'Text Post', icon: FileText, roles: ['teacher', 'influencer', 'student'] },
    { id: 'image', label: 'Image', icon: Image, roles: ['teacher', 'influencer', 'student'] },
    { id: 'video', label: 'Video/Reel', icon: Video, roles: ['teacher', 'influencer'] },
    { id: 'document', label: 'Document/Notes', icon: FileDown, roles: ['teacher', 'influencer', 'student'] }
  ];

  const canUploadType = (type: string) => {
    return contentTypes.find(t => t.id === type)?.roles.includes(user?.role || '') || false;
  };

  const canUploadCategory = (category: string) => {
    return categories.find(c => c.id === category)?.roles.includes(user?.role || '') || false;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setUploadData(prev => ({ ...prev, files }));
  };

  const handleTagAdd = () => {
    if (tagInput.trim() && !uploadData.tags.includes(tagInput.trim())) {
      setUploadData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const handleTagRemove = (tag: string) => {
    setUploadData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    
    try {
      await onUpload(uploadData);
      setUploadData({
        title: '',
        content: '',
        type: 'text',
        category: 'general',
        subject: '',
        tags: [],
        visibility: 'public',
        isAnonymous: false,
        groupName: '',
        files: []
      });
      onClose();
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setIsUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">Create Content</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Content Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Content Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              {contentTypes.map((type) => {
                const Icon = type.icon;
                const canUpload = canUploadType(type.id);
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setUploadData(prev => ({ ...prev, type: type.id as any }))}
                    disabled={!canUpload}
                    className={`p-3 border rounded-lg text-left transition-colors ${
                      uploadData.type === type.id
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : canUpload
                        ? 'border-gray-300 hover:border-green-300'
                        : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <Icon className="w-5 h-5 mb-2" />
                    <div className="text-sm font-medium">{type.label}</div>
                    {!canUpload && (
                      <div className="text-xs text-gray-400 mt-1">
                        {user?.role === 'student' ? 'Teachers/Influencers only' : 'Not available'}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title *
            </label>
            <input
              type="text"
              value={uploadData.title}
              onChange={(e) => setUploadData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter a descriptive title..."
              required
            />
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              value={uploadData.content}
              onChange={(e) => setUploadData(prev => ({ ...prev, content: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              rows={4}
              placeholder="Describe your content..."
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              value={uploadData.category}
              onChange={(e) => setUploadData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            >
              {categories.map((category) => {
                const canUpload = canUploadCategory(category.id);
                return (
                  <option key={category.id} value={category.id} disabled={!canUpload}>
                    {category.label} {!canUpload ? '(Not available)' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Subject (for students) */}
          {user?.role === 'student' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject
              </label>
              <select
                value={uploadData.subject}
                onChange={(e) => setUploadData(prev => ({ ...prev, subject: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">Select Subject</option>
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {uploadData.type === 'video' ? 'Video File' : 
               uploadData.type === 'image' ? 'Image File' : 
               uploadData.type === 'document' ? 'Document File' : 'Attachments'}
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                accept={
                  uploadData.type === 'video' ? 'video/*' :
                  uploadData.type === 'image' ? 'image/*' :
                  uploadData.type === 'document' ? '.pdf,.doc,.docx,.txt' :
                  '*'
                }
                multiple={uploadData.type !== 'video'}
                className="hidden"
              />
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-2">
                Click to upload or drag and drop
              </p>
              <Button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                size="sm"
              >
                Choose Files
              </Button>
              {uploadData.files.length > 0 && (
                <div className="mt-3">
                  {uploadData.files.map((file, index) => (
                    <div key={index} className="text-sm text-gray-600">
                      {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleTagAdd())}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Add tags (press Enter)"
              />
              <Button type="button" onClick={handleTagAdd} size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {uploadData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {uploadData.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-green-100 text-green-700 text-sm rounded-full flex items-center gap-1"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => handleTagRemove(tag)}
                      className="text-green-600 hover:text-green-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Anonymous Group Option */}
          {user?.role === 'student' && (
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="anonymous"
                  checked={uploadData.isAnonymous}
                  onChange={(e) => setUploadData(prev => ({ ...prev, isAnonymous: e.target.checked }))}
                  className="mr-2"
                />
                <label htmlFor="anonymous" className="text-sm text-gray-700">
                  Post anonymously
                </label>
              </div>
              
              {uploadData.isAnonymous && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Anonymous Group Name
                  </label>
                  <input
                    type="text"
                    value={uploadData.groupName}
                    onChange={(e) => setUploadData(prev => ({ ...prev, groupName: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="e.g., Math Study Group, Physics Help"
                  />
                </div>
              )}
            </div>
          )}

          {/* Visibility */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Visibility
            </label>
            <select
              value={uploadData.visibility}
              onChange={(e) => setUploadData(prev => ({ ...prev, visibility: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="public">Public (Everyone can see)</option>
              <option value="friends">Friends Only</option>
              <option value="private">Private (Only me)</option>
            </select>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isUploading}
              className="flex-1"
            >
              {isUploading ? 'Uploading...' : 'Upload Content'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;
