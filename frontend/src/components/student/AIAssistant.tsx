'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Send, 
  Bot, 
  User, 
  BookOpen, 
  MapPin, 
  Star,
  GraduationCap,
  TrendingUp,
  MessageCircle
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

interface CollegeRecommendation {
  name: string;
  location: string;
  rating: number;
  matchScore: number;
  courses: string[];
  fees: string;
  placement: string;
}

const AIAssistant: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: `Hello ${user?.name}! I'm your AI college guidance assistant. I can help you find the perfect college based on your marks, interests, and preferences. What would you like to know?`,
      timestamp: new Date(),
      suggestions: [
        'Recommend colleges for me',
        'What are the best engineering colleges?',
        'Help me choose a career path',
        'Tell me about college admissions'
      ]
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [userProfile, setUserProfile] = useState({
    marks: user?.studentInfo?.marks || 0,
    interests: user?.studentInfo?.interests || [],
    location: user?.studentInfo?.city || '',
    budget: '',
    preferredCourses: [] as string[]
  });
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({
    marks: user?.studentInfo?.marks || 0,
    interests: user?.studentInfo?.interests?.join(', ') || '',
    location: user?.studentInfo?.city || '',
    budget: '',
    preferredCourses: ''
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentMessage = inputMessage;
    setInputMessage('');
    setIsTyping(true);

    try {
      // Call the real AI API
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          message: currentMessage,
          context: userProfile
        })
      });

      const data = await response.json();

      if (data.success) {
        const botResponse: Message = {
          id: Date.now().toString(),
          type: 'bot',
          content: data.data.response,
          timestamp: new Date(),
          suggestions: data.data.suggestions
        };
        setMessages(prev => [...prev, botResponse]);
      } else {
        throw new Error(data.message || 'Failed to get AI response');
      }
    } catch (error) {
      console.error('Error calling AI API:', error);
      const errorResponse: Message = {
        id: Date.now().toString(),
        type: 'bot',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
        suggestions: ['Try again', 'Get college recommendations', 'Career guidance']
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const getCollegeRecommendations = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/recommendations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          marks: userProfile.marks,
          preferredCourses: userProfile.preferredCourses,
          location: userProfile.location,
          budget: userProfile.budget ? parseInt(userProfile.budget) : undefined,
          interests: userProfile.interests
        })
      });

      const data = await response.json();

      if (data.success) {
        const recommendations = data.data.recommendations;
        let responseText = 'Based on your profile, here are my college recommendations:\n\n';
        
        if (recommendations.excellent.length > 0) {
          responseText += '🌟 **Excellent Matches:**\n';
          recommendations.excellent.slice(0, 3).forEach((college: any) => {
            responseText += `• ${college.name} (${college.matchScore}% match)\n`;
          });
          responseText += '\n';
        }

        if (recommendations.good.length > 0) {
          responseText += '✅ **Good Matches:**\n';
          recommendations.good.slice(0, 3).forEach((college: any) => {
            responseText += `• ${college.name} (${college.matchScore}% match)\n`;
          });
          responseText += '\n';
        }

        if (recommendations.fair.length > 0) {
          responseText += '📚 **Fair Matches:**\n';
          recommendations.fair.slice(0, 2).forEach((college: any) => {
            responseText += `• ${college.name} (${college.matchScore}% match)\n`;
          });
        }

        const botResponse: Message = {
          id: Date.now().toString(),
          type: 'bot',
          content: responseText,
          timestamp: new Date(),
          suggestions: ['Show me more details', 'What about other courses?', 'Compare these colleges']
        };
        setMessages(prev => [...prev, botResponse]);
      } else {
        throw new Error(data.message || 'Failed to get recommendations');
      }
    } catch (error) {
      console.error('Error getting recommendations:', error);
      const errorResponse: Message = {
        id: Date.now().toString(),
        type: 'bot',
        content: 'Sorry, I couldn\'t get college recommendations right now. Please try again later.',
        timestamp: new Date(),
        suggestions: ['Try again', 'Update my profile', 'Get career guidance']
      };
      setMessages(prev => [...prev, errorResponse]);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    if (suggestion.includes('recommend') || suggestion.includes('college')) {
      getCollegeRecommendations();
    } else {
      setInputMessage(suggestion);
    }
  };

  const handleProfileUpdate = () => {
    const updatedProfile = {
      marks: parseInt(profileForm.marks.toString()),
      interests: profileForm.interests.split(',').map(i => i.trim()).filter(i => i),
      location: profileForm.location,
      budget: profileForm.budget,
      preferredCourses: profileForm.preferredCourses.split(',').map(c => c.trim()).filter(c => c)
    };
    
    setUserProfile(updatedProfile);
    setShowProfileModal(false);
    
    // Show success message
    const successMessage: Message = {
      id: Date.now().toString(),
      type: 'bot',
      content: 'Great! Your profile has been updated. Now I can give you better college recommendations based on your preferences.',
      timestamp: new Date(),
      suggestions: ['Get college recommendations', 'What are the best courses?', 'Career guidance']
    };
    setMessages(prev => [...prev, successMessage]);
  };

  const mockRecommendations: CollegeRecommendation[] = [
    {
      name: 'IIT Delhi',
      location: 'New Delhi',
      rating: 4.8,
      matchScore: 95,
      courses: ['Computer Science', 'Electronics', 'Mechanical'],
      fees: '₹2.5 Lakhs/year',
      placement: '₹25 LPA average'
    },
    {
      name: 'IIT Bombay',
      location: 'Mumbai',
      rating: 4.7,
      matchScore: 92,
      courses: ['Computer Science', 'Chemical', 'Civil'],
      fees: '₹2.5 Lakhs/year',
      placement: '₹22 LPA average'
    },
    {
      name: 'NIT Trichy',
      location: 'Tiruchirappalli',
      rating: 4.5,
      matchScore: 88,
      courses: ['Computer Science', 'Electronics', 'Mechanical'],
      fees: '₹1.5 Lakhs/year',
      placement: '₹15 LPA average'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">AI College Guidance</h1>
        <p className="text-gray-600">Get personalized college recommendations and career guidance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-[600px] flex flex-col">
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 bg-green-50">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">AI Assistant</h3>
                  <p className="text-sm text-gray-600">Online • Ready to help</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 ${
                      message.type === 'user' ? 'text-green-100' : 'text-gray-500'
                    }`}>
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {messages.length > 0 && messages[messages.length - 1].type === 'bot' && messages[messages.length - 1].suggestions && (
                <div className="flex flex-wrap gap-2">
                  {messages[messages.length - 1].suggestions!.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full hover:bg-green-200 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask me anything about colleges or careers..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <Button onClick={handleSendMessage} disabled={!inputMessage.trim()}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* User Profile */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Profile</h3>
            <div className="space-y-3">
              <div className="flex items-center text-sm">
                <Star className="w-4 h-4 text-yellow-500 mr-2" />
                <span className="text-gray-600">Marks: </span>
                <span className="font-medium ml-1">{userProfile.marks}%</span>
              </div>
              <div className="flex items-center text-sm">
                <MapPin className="w-4 h-4 text-blue-500 mr-2" />
                <span className="text-gray-600">Location: </span>
                <span className="font-medium ml-1">{userProfile.location || 'Not specified'}</span>
              </div>
              <div className="flex items-center text-sm">
                <BookOpen className="w-4 h-4 text-green-500 mr-2" />
                <span className="text-gray-600">Interests: </span>
                <span className="font-medium ml-1">
                  {userProfile.interests.length > 0 ? userProfile.interests.join(', ') : 'Not specified'}
                </span>
              </div>
            </div>
            <Button 
              variant="outline" 
              className="w-full mt-4"
              onClick={() => setShowProfileModal(true)}
            >
              Update Profile
            </Button>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => getCollegeRecommendations()}
              >
                <GraduationCap className="w-4 h-4 mr-2" />
                Get College Recommendations
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => handleSuggestionClick('What are the best engineering colleges?')}
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                Top Engineering Colleges
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => handleSuggestionClick('Help me choose a career path')}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Career Guidance
              </Button>
            </div>
          </div>

          {/* Sample Recommendations */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Recommendations</h3>
            <div className="space-y-3">
              {mockRecommendations.map((college, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{college.name}</h4>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                      {college.matchScore}% match
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{college.location}</p>
                  <div className="flex items-center text-sm text-gray-600">
                    <Star className="w-3 h-3 text-yellow-500 mr-1" />
                    {college.rating}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Update Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Your Profile</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Marks/Percentage</label>
                <input
                  type="number"
                  value={profileForm.marks}
                  onChange={(e) => setProfileForm({...profileForm, marks: parseInt(e.target.value) || 0})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter your marks (0-100)"
                  min="0"
                  max="100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Interests</label>
                <input
                  type="text"
                  value={profileForm.interests}
                  onChange={(e) => setProfileForm({...profileForm, interests: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., programming, medicine, business"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Location</label>
                <input
                  type="text"
                  value={profileForm.location}
                  onChange={(e) => setProfileForm({...profileForm, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., Delhi, Mumbai, Bangalore"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Budget (Annual)</label>
                <input
                  type="number"
                  value={profileForm.budget}
                  onChange={(e) => setProfileForm({...profileForm, budget: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., 500000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Courses</label>
                <input
                  type="text"
                  value={profileForm.preferredCourses}
                  onChange={(e) => setProfileForm({...profileForm, preferredCourses: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., Computer Science, Medicine, Business"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowProfileModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleProfileUpdate}
              >
                Update Profile
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
