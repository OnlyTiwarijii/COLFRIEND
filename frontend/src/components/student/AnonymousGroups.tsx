'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Users, 
  Plus, 
  Search, 
  MessageCircle, 
  Lock, 
  Eye,
  EyeOff,
  BookOpen,
  Calendar,
  UserPlus
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface AnonymousGroup {
  _id: string;
  name: string;
  description: string;
  subject: string;
  memberCount: number;
  maxMembers: number;
  isPrivate: boolean;
  createdBy: string;
  createdAt: string;
  tags: string[];
  recentActivity: string;
}

interface GroupMessage {
  _id: string;
  content: string;
  timestamp: string;
  isAnonymous: boolean;
  senderName?: string;
}

const AnonymousGroups: React.FC = () => {
  const { user } = useAuth();
  const [groups, setGroups] = useState<AnonymousGroup[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<AnonymousGroup | null>(null);
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    subject: '',
    maxMembers: 50,
    isPrivate: false
  });

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History',
    'Geography', 'Economics', 'Computer Science', 'Engineering', 'Medicine',
    'Business', 'Arts', 'Literature', 'Philosophy', 'Psychology', 'Other'
  ];

  // Mock data for demonstration
  useEffect(() => {
    const mockGroups: AnonymousGroup[] = [
      {
        _id: '1',
        name: 'Math Study Buddies',
        description: 'Anonymous group for sharing math problems and solutions',
        subject: 'Mathematics',
        memberCount: 12,
        maxMembers: 30,
        isPrivate: false,
        createdBy: 'anonymous',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ['calculus', 'algebra', 'geometry'],
        recentActivity: '2 hours ago'
      },
      {
        _id: '2',
        name: 'Physics Help Group',
        description: 'Discuss physics concepts and solve problems together',
        subject: 'Physics',
        memberCount: 8,
        maxMembers: 25,
        isPrivate: true,
        createdBy: 'anonymous',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ['mechanics', 'thermodynamics', 'quantum'],
        recentActivity: '1 day ago'
      },
      {
        _id: '3',
        name: 'CS Study Circle',
        description: 'Programming and computer science discussions',
        subject: 'Computer Science',
        memberCount: 15,
        maxMembers: 40,
        isPrivate: false,
        createdBy: 'anonymous',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ['programming', 'algorithms', 'data-structures'],
        recentActivity: '30 minutes ago'
      }
    ];

    setGroups(mockGroups);
  }, []);

  const filteredGroups = groups.filter(group => {
    const matchesSearch = group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         group.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         group.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSubject = selectedSubject === '' || group.subject === selectedSubject;
    return matchesSearch && matchesSubject;
  });

  const handleCreateGroup = () => {
    const group: AnonymousGroup = {
      _id: Date.now().toString(),
      name: newGroup.name,
      description: newGroup.description,
      subject: newGroup.subject,
      memberCount: 1,
      maxMembers: newGroup.maxMembers,
      isPrivate: newGroup.isPrivate,
      createdBy: 'anonymous',
      createdAt: new Date().toISOString(),
      tags: [],
      recentActivity: 'Just now'
    };

    setGroups(prev => [group, ...prev]);
    setNewGroup({ name: '', description: '', subject: '', maxMembers: 50, isPrivate: false });
    setShowCreateModal(false);
  };

  const handleJoinGroup = (groupId: string) => {
    setGroups(prev => prev.map(group => 
      group._id === groupId 
        ? { ...group, memberCount: Math.min(group.memberCount + 1, group.maxMembers) }
        : group
    ));
  };

  const handleSendMessage = () => {
    if (newMessage.trim() && selectedGroup) {
      const message: GroupMessage = {
        _id: Date.now().toString(),
        content: newMessage,
        timestamp: new Date().toISOString(),
        isAnonymous: true,
        senderName: `Student${Math.floor(Math.random() * 1000)}`
      };

      setMessages(prev => [...prev, message]);
      setNewMessage('');
    }
  };

  if (selectedGroup) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        {/* Group Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{selectedGroup.name}</h1>
                <p className="text-sm text-gray-600">{selectedGroup.subject}</p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => setSelectedGroup(null)}
            >
              Back to Groups
            </Button>
          </div>
          
          <p className="text-gray-700 mb-4">{selectedGroup.description}</p>
          
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4" />
              <span>{selectedGroup.memberCount}/{selectedGroup.maxMembers} members</span>
            </div>
            <div className="flex items-center space-x-1">
              {selectedGroup.isPrivate ? <Lock className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{selectedGroup.isPrivate ? 'Private' : 'Public'}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span>Created {new Date(selectedGroup.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Group Messages</h2>
          
          <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <MessageCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((message) => (
                <div key={message._id} className="flex space-x-3">
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                    <span className="text-xs font-medium text-gray-600">
                      {message.senderName?.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-medium text-gray-900">
                        {message.senderName}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-gray-700">{message.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Message Input */}
          <div className="flex space-x-3">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type your message..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
              Send
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Anonymous Study Groups</h1>
            <p className="text-gray-600">Join anonymous groups to study together without revealing your identity</p>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Group
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search groups..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Subjects</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGroups.map((group) => (
          <div key={group._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{group.name}</h3>
                  <p className="text-sm text-gray-600">{group.subject}</p>
                </div>
              </div>
              {group.isPrivate && <Lock className="w-4 h-4 text-gray-400" />}
            </div>

            <p className="text-gray-700 text-sm mb-4">{group.description}</p>

            <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>{group.memberCount}/{group.maxMembers}</span>
              </div>
              <span>Active {group.recentActivity}</span>
            </div>

            <div className="flex space-x-2">
              <Button
                size="sm"
                onClick={() => setSelectedGroup(group)}
                className="flex-1"
              >
                <MessageCircle className="w-4 h-4 mr-1" />
                View
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleJoinGroup(group._id)}
                disabled={group.memberCount >= group.maxMembers}
              >
                <UserPlus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Create Anonymous Group</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Group Name *
                </label>
                <input
                  type="text"
                  value={newGroup.name}
                  onChange={(e) => setNewGroup(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Math Study Buddies"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={newGroup.description}
                  onChange={(e) => setNewGroup(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Describe what this group is about..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject *
                </label>
                <select
                  value={newGroup.subject}
                  onChange={(e) => setNewGroup(prev => ({ ...prev, subject: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Subject</option>
                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Members
                </label>
                <input
                  type="number"
                  value={newGroup.maxMembers}
                  onChange={(e) => setNewGroup(prev => ({ ...prev, maxMembers: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="5"
                  max="100"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="private"
                  checked={newGroup.isPrivate}
                  onChange={(e) => setNewGroup(prev => ({ ...prev, isPrivate: e.target.checked }))}
                  className="mr-2"
                />
                <label htmlFor="private" className="text-sm text-gray-700">
                  Make this group private (invite only)
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowCreateModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateGroup}
                disabled={!newGroup.name || !newGroup.description || !newGroup.subject}
                className="flex-1"
              >
                Create Group
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnonymousGroups;
