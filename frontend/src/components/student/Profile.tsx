'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  User, 
  Mail, 
  MapPin, 
  GraduationCap, 
  Star, 
  Edit3,
  Save,
  X,
  Camera,
  BookOpen,
  Award
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';

const Profile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    studentInfo: {
      class: user?.studentInfo?.class || '',
      college: user?.studentInfo?.college || '',
      city: user?.studentInfo?.city || '',
      state: user?.studentInfo?.state || '',
      marks: user?.studentInfo?.marks || 0,
      interests: user?.studentInfo?.interests || [],
      subjects: user?.studentInfo?.subjects || [],
      graduationYear: user?.studentInfo?.graduationYear || new Date().getFullYear() + 1,
      currentYear: user?.studentInfo?.currentYear || 1
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name.startsWith('studentInfo.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        studentInfo: {
          ...prev.studentInfo,
          [field]: field === 'marks' || field === 'graduationYear' || field === 'currentYear' 
            ? parseInt(value) || 0 
            : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleInterestChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const interests = e.target.value.split(',').map(interest => interest.trim()).filter(Boolean);
    setFormData(prev => ({
      ...prev,
      studentInfo: {
        ...prev.studentInfo,
        interests
      }
    }));
  };

  const handleSubjectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const subjects = e.target.value.split(',').map(subject => subject.trim()).filter(Boolean);
    setFormData(prev => ({
      ...prev,
      studentInfo: {
        ...prev.studentInfo,
        subjects
      }
    }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const success = await updateProfile(formData);
      if (success) {
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: '',
      studentInfo: {
        class: user?.studentInfo?.class || '',
        college: user?.studentInfo?.college || '',
        city: user?.studentInfo?.city || '',
        state: user?.studentInfo?.state || '',
        marks: user?.studentInfo?.marks || 0,
        interests: user?.studentInfo?.interests || [],
        subjects: user?.studentInfo?.subjects || [],
        graduationYear: user?.studentInfo?.graduationYear || new Date().getFullYear() + 1,
        currentYear: user?.studentInfo?.currentYear || 1
      }
    });
    setIsEditing(false);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} className="flex items-center">
              <Edit3 className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          ) : (
            <div className="flex space-x-2">
              <Button variant="outline" onClick={handleCancel} className="flex items-center">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={loading} className="flex items-center">
                <Save className="w-4 h-4 mr-2" />
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-center">
              <div className="relative inline-block">
                <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white text-2xl font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                {isEditing && (
                  <button className="absolute bottom-0 right-0 bg-white border-2 border-gray-300 rounded-full p-2 hover:bg-gray-50">
                    <Camera className="w-4 h-4 text-gray-600" />
                  </button>
                )}
              </div>
              
              <h2 className="text-xl font-semibold text-gray-900 mb-1">
                {isEditing ? (
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="text-center font-semibold bg-transparent border-b border-gray-300 focus:border-green-500 focus:outline-none"
                  />
                ) : (
                  user.name
                )}
              </h2>
              
              <p className="text-gray-600 mb-4 capitalize">
                {user.role} • {user.studentInfo?.class || 'Student'}
              </p>
              
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center justify-center">
                  <Mail className="w-4 h-4 mr-2" />
                  {isEditing ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="flex-1 bg-transparent border-b border-gray-300 focus:border-green-500 focus:outline-none"
                    />
                  ) : (
                    user.email
                  )}
                </div>
                
                {user.phone && (
                  <div className="flex items-center justify-center">
                    <User className="w-4 h-4 mr-2" />
                    {isEditing ? (
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="flex-1 bg-transparent border-b border-gray-300 focus:border-green-500 focus:outline-none"
                      />
                    ) : (
                      user.phone
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Academic Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class/Program
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="studentInfo.class"
                    value={formData.studentInfo.class}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="e.g., B.Tech, B.Sc, etc."
                  />
                ) : (
                  <p className="text-gray-900">{user.studentInfo?.class || 'Not specified'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  College/University
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="studentInfo.college"
                    value={formData.studentInfo.college}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter your college name"
                  />
                ) : (
                  <p className="text-gray-900">{user.studentInfo?.college || 'Not specified'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="studentInfo.city"
                    value={formData.studentInfo.city}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter your city"
                  />
                ) : (
                  <p className="text-gray-900">{user.studentInfo?.city || 'Not specified'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="studentInfo.state"
                    value={formData.studentInfo.state}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter your state"
                  />
                ) : (
                  <p className="text-gray-900">{user.studentInfo?.state || 'Not specified'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Marks/Percentage
                </label>
                {isEditing ? (
                  <input
                    type="number"
                    name="studentInfo.marks"
                    value={formData.studentInfo.marks}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter your marks"
                  />
                ) : (
                  <p className="text-gray-900">{user.studentInfo?.marks || 'Not specified'}%</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Year
                </label>
                {isEditing ? (
                  <select
                    name="studentInfo.currentYear"
                    value={formData.studentInfo.currentYear}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                    <option value={4}>4th Year</option>
                    <option value={5}>5th Year</option>
                  </select>
                ) : (
                  <p className="text-gray-900">Year {user.studentInfo?.currentYear || 'Not specified'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Graduation Year
                </label>
                {isEditing ? (
                  <input
                    type="number"
                    name="studentInfo.graduationYear"
                    value={formData.studentInfo.graduationYear}
                    onChange={handleChange}
                    min="2024"
                    max="2030"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-900">{user.studentInfo?.graduationYear || 'Not specified'}</p>
                )}
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subjects
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.studentInfo.subjects.join(', ')}
                  onChange={handleSubjectChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter subjects separated by commas"
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {user.studentInfo?.subjects && user.studentInfo.subjects.length > 0 ? (
                    user.studentInfo.subjects.map((subject, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full"
                      >
                        {subject}
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-500">No subjects specified</p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Interests
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.studentInfo.interests.join(', ')}
                  onChange={handleInterestChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter interests separated by commas"
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {user.studentInfo?.interests && user.studentInfo.interests.length > 0 ? (
                    user.studentInfo.interests.map((interest, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full"
                      >
                        {interest}
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-500">No interests specified</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Account Information */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Account Information</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Member since</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatDate(user.createdAt)}
                </span>
              </div>
              
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Account status</span>
                <span className={`text-sm font-medium ${
                  user.isActive ? 'text-green-600' : 'text-red-600'
                }`}>
                  {user.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Verification status</span>
                <span className={`text-sm font-medium ${
                  user.isVerified ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {user.isVerified ? 'Verified' : 'Pending'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
