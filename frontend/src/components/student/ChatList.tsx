'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  MessageCircle, 
  Search, 
  Plus,
  MoreVertical,
  Phone,
  Video,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatRelativeTime } from '@/lib/utils';

interface Chat {
  _id: string;
  type: 'direct' | 'group';
  name?: string;
  participants: Array<{
    user: {
      _id: string;
      name: string;
      avatar: string;
    };
    role: string;
    lastSeen: string;
  }>;
  lastMessage: {
    content: string;
    sender: {
      _id: string;
      name: string;
    };
    timestamp: string;
  };
  unreadCount: number;
  isOnline: boolean;
}

const ChatList: React.FC = () => {
  const { user } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChat, setSelectedChat] = useState<string | null>(null);

  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      setLoading(true);
      // Mock data for now - replace with actual API call
      const mockChats: Chat[] = [
        {
          _id: '1',
          type: 'direct',
          participants: [
            {
              user: {
                _id: '2',
                name: 'Rahul Sharma',
                avatar: ''
              },
              role: 'member',
              lastSeen: new Date(Date.now() - 5 * 60 * 1000).toISOString()
            },
            {
              user: {
                _id: user?._id || '1',
                name: user?.name || 'You',
                avatar: ''
              },
              role: 'member',
              lastSeen: new Date().toISOString()
            }
          ],
          lastMessage: {
            content: 'Hey! How are your studies going?',
            sender: {
              _id: '2',
              name: 'Rahul Sharma'
            },
            timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString()
          },
          unreadCount: 2,
          isOnline: true
        },
        {
          _id: '2',
          type: 'group',
          name: 'CS Study Group',
          participants: [
            {
              user: {
                _id: '3',
                name: 'Priya Patel',
                avatar: ''
              },
              role: 'admin',
              lastSeen: new Date(Date.now() - 10 * 60 * 1000).toISOString()
            },
            {
              user: {
                _id: '4',
                name: 'Amit Kumar',
                avatar: ''
              },
              role: 'member',
              lastSeen: new Date(Date.now() - 15 * 60 * 1000).toISOString()
            },
            {
              user: {
                _id: user?._id || '1',
                name: user?.name || 'You',
                avatar: ''
              },
              role: 'member',
              lastSeen: new Date().toISOString()
            }
          ],
          lastMessage: {
            content: 'Don\'t forget about tomorrow\'s assignment!',
            sender: {
              _id: '3',
              name: 'Priya Patel'
            },
            timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString()
          },
          unreadCount: 0,
          isOnline: false
        },
        {
          _id: '3',
          type: 'direct',
          participants: [
            {
              user: {
                _id: '5',
                name: 'Dr. Sarah Johnson',
                avatar: ''
              },
              role: 'member',
              lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
            },
            {
              user: {
                _id: user?._id || '1',
                name: user?.name || 'You',
                avatar: ''
              },
              role: 'member',
              lastSeen: new Date().toISOString()
            }
          ],
          lastMessage: {
            content: 'Thank you for the clarification!',
            sender: {
              _id: user?._id || '1',
              name: user?.name || 'You'
            },
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
          },
          unreadCount: 0,
          isOnline: false
        }
      ];

      setChats(mockChats);
    } catch (error) {
      console.error('Error fetching chats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getChatName = (chat: Chat) => {
    if (chat.type === 'group') {
      return chat.name || 'Group Chat';
    }
    
    const otherParticipant = chat.participants.find(
      p => p.user._id !== user?._id
    );
    return otherParticipant?.user.name || 'Unknown User';
  };

  const getChatAvatar = (chat: Chat) => {
    if (chat.type === 'group') {
      return (
        <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
          <Users className="w-6 h-6 text-white" />
        </div>
      );
    }
    
    const otherParticipant = chat.participants.find(
      p => p.user._id !== user?._id
    );
    
    return (
      <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center relative">
        <span className="text-white font-medium">
          {otherParticipant?.user.name.charAt(0).toUpperCase() || 'U'}
        </span>
        {chat.isOnline && (
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-white rounded-full"></div>
        )}
      </div>
    );
  };

  const filteredChats = chats.filter(chat => {
    const chatName = getChatName(chat);
    return chatName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
          <Button 
            onClick={() => {
              // TODO: Implement new chat functionality
              alert('New chat functionality will be implemented');
            }}
            className="flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Chat
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {filteredChats.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <MessageCircle className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No conversations found</h3>
            <p className="text-gray-600">
              {searchTerm 
                ? 'Try adjusting your search terms'
                : 'Start a new conversation with your peers'
              }
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredChats.map((chat) => (
              <div
                key={chat._id}
                className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                  selectedChat === chat._id ? 'bg-green-50 border-r-4 border-green-500' : ''
                }`}
                onClick={() => setSelectedChat(chat._id)}
              >
                <div className="flex items-center space-x-4">
                  {getChatAvatar(chat)}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {getChatName(chat)}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">
                          {formatRelativeTime(chat.lastMessage.timestamp)}
                        </span>
                        {chat.unreadCount > 0 && (
                          <span className="bg-green-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-sm text-gray-600 truncate">
                        {chat.lastMessage.sender._id === user?._id ? 'You: ' : ''}
                        {chat.lastMessage.content}
                      </p>
                      <div className="flex items-center space-x-1 ml-2">
                        <button className="p-1 text-gray-400 hover:text-gray-600">
                          <Phone className="w-4 h-4" />
                        </button>
                        <button className="p-1 text-gray-400 hover:text-gray-600">
                          <Video className="w-4 h-4" />
                        </button>
                        <button className="p-1 text-gray-400 hover:text-gray-600">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chat Preview (when a chat is selected) */}
      {selectedChat && (
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Chat with {getChatName(chats.find(c => c._id === selectedChat)!)}
            </h3>
            <p className="text-gray-600 mb-4">
              Click to open the full chat interface
            </p>
            <Button
              onClick={() => {
                // TODO: Implement full chat interface
                alert('Full chat interface will be implemented');
              }}
            >
              Open Chat
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatList;
