'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Search, 
  MapPin, 
  GraduationCap, 
  Users, 
  MessageCircle,
  UserPlus,
  Filter
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface Peer {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  studentInfo: {
    class?: string;
    college?: string;
    city?: string;
    state?: string;
    marks?: number;
    interests?: string[];
    subjects?: string[];
    graduationYear?: number;
    currentYear?: number;
  };
  isFriend: boolean;
  mutualFriends: number;
}

const PeerSearch: React.FC = () => {
  const { user } = useAuth();
  const [peers, setPeers] = useState<Peer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCollege, setSelectedCollege] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [friends, setFriends] = useState<Set<string>>(new Set());

  const colleges = [
    'IIT Delhi', 'IIT Bombay', 'IIT Madras', 'IIT Kanpur', 'IIT Kharagpur',
    'NIT Trichy', 'NIT Surathkal', 'NIT Warangal', 'NIT Calicut',
    'Delhi University', 'Mumbai University', 'Pune University'
  ];

  const cities = [
    'Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad',
    'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur'
  ];

  const subjects = [
    'Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Chemical',
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Economics',
    'Business Administration', 'Medicine', 'Law', 'Arts'
  ];

  useEffect(() => {
    fetchPeers();
  }, [searchTerm, selectedCollege, selectedCity, selectedSubject]);

  const fetchPeers = async () => {
    try {
      setLoading(true);
      // Mock data for now - replace with actual API call
      const mockPeers: Peer[] = [
        {
          _id: '1',
          name: 'Rahul Sharma',
          email: 'rahul@example.com',
          avatar: '',
          studentInfo: {
            class: 'B.Tech',
            college: 'IIT Delhi',
            city: 'Delhi',
            state: 'Delhi',
            marks: 85,
            interests: ['Programming', 'AI/ML', 'Web Development'],
            subjects: ['Computer Science'],
            graduationYear: 2025,
            currentYear: 3
          },
          isFriend: false,
          mutualFriends: 5
        },
        {
          _id: '2',
          name: 'Priya Patel',
          email: 'priya@example.com',
          avatar: '',
          studentInfo: {
            class: 'B.Tech',
            college: 'IIT Bombay',
            city: 'Mumbai',
            state: 'Maharashtra',
            marks: 92,
            interests: ['Data Science', 'Machine Learning', 'Research'],
            subjects: ['Computer Science'],
            graduationYear: 2024,
            currentYear: 4
          },
          isFriend: true,
          mutualFriends: 3
        },
        {
          _id: '3',
          name: 'Amit Kumar',
          email: 'amit@example.com',
          avatar: '',
          studentInfo: {
            class: 'B.Tech',
            college: 'NIT Trichy',
            city: 'Trichy',
            state: 'Tamil Nadu',
            marks: 78,
            interests: ['Electronics', 'IoT', 'Robotics'],
            subjects: ['Electronics'],
            graduationYear: 2025,
            currentYear: 3
          },
          isFriend: false,
          mutualFriends: 2
        }
      ];

      setPeers(mockPeers);
    } catch (error) {
      console.error('Error fetching peers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFriend = async (peerId: string) => {
    try {
      const newFriends = new Set(friends);
      newFriends.add(peerId);
      setFriends(newFriends);

      // Update peer status
      setPeers(peers.map(peer => {
        if (peer._id === peerId) {
          return { ...peer, isFriend: true };
        }
        return peer;
      }));

      // API call would go here
    } catch (error) {
      console.error('Error adding friend:', error);
    }
  };

  const filteredPeers = peers.filter(peer => {
    const matchesSearch = searchTerm === '' || 
      peer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      peer.studentInfo.college?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      peer.studentInfo.city?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCollege = selectedCollege === '' || peer.studentInfo.college === selectedCollege;
    const matchesCity = selectedCity === '' || peer.studentInfo.city === selectedCity;
    const matchesSubject = selectedSubject === '' || 
      peer.studentInfo.subjects?.includes(selectedSubject);

    return matchesSearch && matchesCollege && matchesCity && matchesSubject;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading peers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Find Your Peers</h1>
        <p className="text-gray-600">Connect with students from your college or similar interests</p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by name, college, or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          
          <div className="relative">
            <GraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={selectedCollege}
              onChange={(e) => setSelectedCollege(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none"
            >
              <option value="">All Colleges</option>
              {colleges.map(college => (
                <option key={college} value={college}>{college}</option>
              ))}
            </select>
          </div>
          
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none"
            >
              <option value="">All Cities</option>
              {cities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>
          
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none"
            >
              <option value="">All Subjects</option>
              {subjects.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPeers.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <div className="text-gray-400 mb-4">
              <Users className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No peers found</h3>
            <p className="text-gray-600">
              Try adjusting your search criteria or filters
            </p>
          </div>
        ) : (
          filteredPeers.map((peer) => (
            <div key={peer._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              {/* Profile Header */}
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xl font-medium">
                    {peer.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{peer.name}</h3>
                  <p className="text-sm text-gray-600">{peer.studentInfo.class}</p>
                  <p className="text-sm text-gray-500">{peer.studentInfo.college}</p>
                </div>
              </div>

              {/* Academic Info */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  {peer.studentInfo.city}, {peer.studentInfo.state}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <GraduationCap className="w-4 h-4 mr-2" />
                  Year {peer.studentInfo.currentYear} • {peer.studentInfo.graduationYear}
                </div>
                {peer.studentInfo.marks && (
                  <div className="text-sm text-gray-600">
                    Marks: {peer.studentInfo.marks}%
                  </div>
                )}
              </div>

              {/* Interests */}
              {peer.studentInfo.interests && peer.studentInfo.interests.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Interests</h4>
                  <div className="flex flex-wrap gap-1">
                    {peer.studentInfo.interests.slice(0, 3).map((interest, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full"
                      >
                        {interest}
                      </span>
                    ))}
                    {peer.studentInfo.interests.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                        +{peer.studentInfo.interests.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Mutual Friends */}
              {peer.mutualFriends > 0 && (
                <div className="text-sm text-gray-600 mb-4">
                  {peer.mutualFriends} mutual friend{peer.mutualFriends > 1 ? 's' : ''}
                </div>
              )}

              {/* Actions */}
              <div className="flex space-x-2">
                {peer.isFriend ? (
                  <Button variant="outline" className="flex-1" disabled>
                    <Users className="w-4 h-4 mr-2" />
                    Friends
                  </Button>
                ) : (
                  <Button 
                    className="flex-1"
                    onClick={() => handleAddFriend(peer._id)}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Add Friend
                  </Button>
                )}
                <Button variant="outline" className="flex-1">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Message
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PeerSearch;
