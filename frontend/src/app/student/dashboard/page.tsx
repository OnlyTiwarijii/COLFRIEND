'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import StudentLayout from '@/components/layouts/StudentLayout';
import Feed from '@/components/student/Feed';
import PeerSearch from '@/components/student/PeerSearch';
import ChatList from '@/components/student/ChatList';
import Profile from '@/components/student/Profile';
import AIAssistant from '@/components/student/AIAssistant';
import AnonymousGroups from '@/components/student/AnonymousGroups';
import { 
  Home, 
  Users, 
  MessageCircle, 
  User, 
  Bot,
  Bell,
  Settings,
  Sparkles,
  TrendingUp,
  BookOpen,
  Heart,
  Star,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('feed');

  const tabs = [
    { id: 'feed', label: 'Feed', icon: Home, color: 'from-pink-500 to-rose-500' },
    { id: 'groups', label: 'Study Groups', icon: Users, color: 'from-blue-500 to-cyan-500' },
    { id: 'peers', label: 'Peers', icon: Users, color: 'from-indigo-500 to-purple-500' },
    { id: 'chat', label: 'Chat', icon: MessageCircle, color: 'from-purple-500 to-indigo-500' },
    { id: 'ai', label: 'AI Guide', icon: Bot, color: 'from-emerald-500 to-teal-500' },
    { id: 'profile', label: 'Profile', icon: User, color: 'from-orange-500 to-red-500' },
  ];

  const quickStats = [
    { label: 'Connections', value: '24', icon: Users, color: 'text-blue-400' },
    { label: 'Study Hours', value: '156', icon: BookOpen, color: 'text-green-400' },
    { label: 'Achievements', value: '8', icon: Star, color: 'text-yellow-400' },
    { label: 'AI Sessions', value: '12', icon: Bot, color: 'text-purple-400' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'feed':
        return <Feed />;
      case 'groups':
        return <AnonymousGroups />;
      case 'peers':
        return <PeerSearch />;
      case 'chat':
        return <ChatList />;
      case 'ai':
        return <AIAssistant />;
      case 'profile':
        return <Profile />;
      default:
        return <Feed />;
    }
  };

  if (!user || user.role !== 'student') {
    return null;
  }

  return (
    <StudentLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 slide-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Welcome back, <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">{user.name}</span>! 👋
              </h1>
              <p className="text-white/80 text-lg">Ready to continue your learning journey?</p>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={() => alert('Notifications coming soon!')}>
                <Bell className="w-4 h-4 mr-2" />
                Notifications
              </Button>
              <Button variant="outline" size="sm" onClick={() => alert('Settings coming soon!')}>
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {quickStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="glass-effect rounded-2xl p-6 hover-lift card-hover bounce-in" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm font-medium">{stat.label}</p>
                    <p className="text-2xl font-bold text-white">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="glass-effect rounded-2xl p-2 backdrop-blur-xl">
            <div className="flex space-x-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
                      isActive
                        ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                        : 'text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="glass-effect rounded-3xl p-8 backdrop-blur-xl min-h-[600px]">
          {renderContent()}
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-effect rounded-2xl p-6 hover-lift card-hover">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Daily Challenge</h3>
                <p className="text-white/70 text-sm">Complete today's learning goal</p>
              </div>
            </div>
            <Button className="w-full mt-4 gradient-button">
              <Zap className="w-4 h-4 mr-2" />
              Start Challenge
            </Button>
          </div>

          <div className="glass-effect rounded-2xl p-6 hover-lift card-hover">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Progress</h3>
                <p className="text-white/70 text-sm">You're 75% through this week</p>
              </div>
            </div>
            <Button variant="outline" className="w-full mt-4">
              <Heart className="w-4 h-4 mr-2" />
              View Progress
            </Button>
          </div>

          <div className="glass-effect rounded-2xl p-6 hover-lift card-hover">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Study Groups</h3>
                <p className="text-white/70 text-sm">Join 3 active groups</p>
              </div>
            </div>
            <Button variant="outline" className="w-full mt-4">
              <Users className="w-4 h-4 mr-2" />
              Explore Groups
            </Button>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentDashboard;