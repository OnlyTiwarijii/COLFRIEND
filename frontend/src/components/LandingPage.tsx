'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { 
  BookOpen, 
  Users, 
  MessageCircle, 
  Brain, 
  GraduationCap, 
  Star,
  ArrowRight,
  CheckCircle,
  Sparkles,
  Zap,
  Heart,
  Rocket,
  Play,
  Globe,
  Shield,
  Award
} from 'lucide-react';

const LandingPage: React.FC = () => {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const features = [
    {
      icon: <Users className="w-12 h-12 text-white" />,
      title: 'Connect with Peers',
      description: 'Find and connect with students from your college and other institutions',
      gradient: 'from-pink-500 to-rose-500',
      delay: '0'
    },
    {
      icon: <MessageCircle className="w-12 h-12 text-white" />,
      title: 'Real-time Chat',
      description: 'Chat with friends, join study groups, and collaborate on projects',
      gradient: 'from-blue-500 to-cyan-500',
      delay: '100'
    },
    {
      icon: <Brain className="w-12 h-12 text-white" />,
      title: 'AI Guidance',
      description: 'Get personalized college recommendations and career guidance from our AI',
      gradient: 'from-purple-500 to-indigo-500',
      delay: '200'
    },
    {
      icon: <BookOpen className="w-12 h-12 text-white" />,
      title: 'Educational Content',
      description: 'Access notes, videos, and resources shared by teachers and influencers',
      gradient: 'from-emerald-500 to-teal-500',
      delay: '300'
    }
  ];

  const stats = [
    { number: '10K+', label: 'Active Students', icon: <Users className="w-6 h-6" /> },
    { number: '500+', label: 'Verified Teachers', icon: <GraduationCap className="w-6 h-6" /> },
    { number: '100+', label: 'Colleges Listed', icon: <Globe className="w-6 h-6" /> },
    { number: '50K+', label: 'Study Materials', icon: <BookOpen className="w-6 h-6" /> }
  ];

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'Computer Science Student',
      content: 'Colfriend helped me connect with amazing peers and get into my dream college!',
      avatar: 'PS',
      rating: 5
    },
    {
      name: 'Arjun Patel',
      role: 'Engineering Student',
      content: 'The AI guidance feature is incredible. It gave me perfect college recommendations!',
      avatar: 'AP',
      rating: 5
    },
    {
      name: 'Sneha Reddy',
      role: 'Medical Student',
      content: 'The study materials and peer connections have been life-changing for my preparation.',
      avatar: 'SR',
      rating: 5
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">Colfriend</span>
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <Link href="#features" className="text-white/80 hover:text-white transition-colors">Features</Link>
            <Link href="#testimonials" className="text-white/80 hover:text-white transition-colors">Reviews</Link>
            <Link href="#stats" className="text-white/80 hover:text-white transition-colors">Stats</Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/auth/login">
              <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                Login
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button className="gradient-button">
                Get Started
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 px-6 py-20">
        <div className="max-w-7xl mx-auto text-center">
          <div className="slide-in">
            <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/90 text-sm mb-8">
              <Sparkles className="w-4 h-4 mr-2" />
              Join 10,000+ students already using Colfriend
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Your College Journey
              <span className="block bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                Starts Here
              </span>
            </h1>
            
            <p className="text-xl text-white/80 mb-12 max-w-3xl mx-auto leading-relaxed">
              Connect with peers, get AI-powered college guidance, and access educational content 
              from verified teachers and influencers. Your future is just one click away.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link href="/auth/register">
                <Button size="lg" className="gradient-button text-lg px-8 py-4 hover-lift">
                  <Rocket className="w-5 h-5 mr-2" />
                  Start Your Journey
                </Button>
              </Link>
              <Button 
                size="lg" 
                variant="outline" 
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 text-lg px-8 py-4"
                onClick={() => alert('Demo video coming soon!')}
              >
                <Play className="w-5 h-5 mr-2" />
                Watch Demo
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Why Choose <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">Colfriend?</span>
            </h2>
            <p className="text-xl text-white/80 max-w-3xl mx-auto">
              We provide everything you need to succeed in your academic journey
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group relative"
                style={{ animationDelay: `${feature.delay}ms` }}
              >
                <div className="glass-effect rounded-2xl p-8 text-center hover-lift card-hover">
                  <div className={`w-20 h-20 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-4">{feature.title}</h3>
                  <p className="text-white/70 leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats" className="relative z-10 px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center bounce-in" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="glass-effect rounded-2xl p-8 hover-lift">
                  <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <div className="text-white">{stat.icon}</div>
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-white mb-2">{stat.number}</div>
                  <div className="text-white/70">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="relative z-10 px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-16">
            What Students <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">Say</span>
          </h2>
          
          <div className="relative">
            <div className="glass-effect rounded-3xl p-12 slide-in">
              <div className="flex items-center justify-center mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-6 h-6 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-xl text-white/90 mb-8 leading-relaxed">
                "{testimonials[currentTestimonial].content}"
              </p>
              <div className="flex items-center justify-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  {testimonials[currentTestimonial].avatar}
                </div>
                <div className="text-left">
                  <div className="text-white font-semibold">{testimonials[currentTestimonial].name}</div>
                  <div className="text-white/70">{testimonials[currentTestimonial].role}</div>
                </div>
              </div>
            </div>
            
            {/* Testimonial Indicators */}
            <div className="flex justify-center space-x-2 mt-8">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-3 h-3 rounded-full transition-all ${
                    index === currentTestimonial ? 'bg-white' : 'bg-white/30'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass-effect rounded-3xl p-12">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Transform Your
              <span className="block bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                College Experience?
              </span>
            </h2>
            <p className="text-xl text-white/80 mb-8">
              Join thousands of students who are already using Colfriend to achieve their academic goals
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link href="/auth/register">
                <Button size="lg" className="gradient-button text-lg px-8 py-4 hover-lift">
                  <Zap className="w-5 h-5 mr-2" />
                  Get Started Free
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button size="lg" variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20 text-lg px-8 py-4">
                  Already have an account?
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold text-white">Colfriend</span>
              </div>
              <p className="text-white/70 mb-6 max-w-md">
                Your ultimate platform for college guidance, peer connections, and academic success.
              </p>
              <div className="flex space-x-4">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer">
                  <Award className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-white font-semibold mb-4">Quick Links</h3>
              <div className="space-y-2">
                <Link href="#features" className="block text-white/70 hover:text-white transition-colors">Features</Link>
                <Link href="#testimonials" className="block text-white/70 hover:text-white transition-colors">Reviews</Link>
                <Link href="#stats" className="block text-white/70 hover:text-white transition-colors">Statistics</Link>
                <Link href="/auth/login" className="block text-white/70 hover:text-white transition-colors">Login</Link>
              </div>
            </div>
            
            <div>
              <h3 className="text-white font-semibold mb-4">Support</h3>
              <div className="space-y-2">
                <Link href="#" className="block text-white/70 hover:text-white transition-colors">Help Center</Link>
                <Link href="#" className="block text-white/70 hover:text-white transition-colors">Contact Us</Link>
                <Link href="#" className="block text-white/70 hover:text-white transition-colors">Privacy Policy</Link>
                <Link href="#" className="block text-white/70 hover:text-white transition-colors">Terms of Service</Link>
              </div>
            </div>
          </div>
          
          <div className="border-t border-white/10 mt-12 pt-8 text-center">
            <p className="text-white/70">
              &copy; 2025 Colfriend. Made with ❤️ for students worldwide.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;