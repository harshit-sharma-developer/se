import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CogIcon,
  BookmarkIcon,
  ArchiveBoxIcon,
  NoSymbolIcon,
  BellIcon,
  LockClosedIcon,
  ShieldCheckIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

const SettingsDemo = () => {
  const navigate = useNavigate();

  const settingsFeatures = [
    {
      title: 'Complete Settings Page',
      description: 'Instagram-style settings with all options',
      icon: CogIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      path: '/settings',
      features: ['Saved Posts', 'Archive', 'Your Activity', 'Notifications', 'Privacy', 'Security', 'Blocked Accounts', 'Help & About']
    }
  ];

  const individualFeatures = [
    {
      title: 'Saved Posts',
      description: 'View and manage saved content',
      icon: BookmarkIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Archive',
      description: 'Archived posts and stories',
      icon: ArchiveBoxIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Notifications',
      description: 'Push, email, and SMS settings',
      icon: BellIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      title: 'Privacy',
      description: 'Account privacy controls',
      icon: LockClosedIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      title: 'Security',
      description: 'Login and security settings',
      icon: ShieldCheckIcon,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50'
    },
    {
      title: 'Activity',
      description: 'Review your Instagram activity',
      icon: ChartBarIcon,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50'
    },
    {
      title: 'Blocked Accounts',
      description: 'Manage blocked users',
      icon: NoSymbolIcon,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <CogIcon className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Instagram Settings</h1>
          <p className="text-gray-600">Complete settings interface with all Instagram features</p>
        </div>

        {/* Main Settings Card */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <CogIcon className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Complete Settings Page</h2>
              <p className="text-gray-600">All Instagram settings in one place</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {settingsFeatures[0].features.map((feature, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-sm font-medium text-gray-700">{feature}</p>
              </div>
            ))}
          </div>

          <button
            onClick={() => navigate('/settings')}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105"
          >
            Open Settings Page
          </button>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {individualFeatures.map((feature, index) => (
            <div key={index} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-3 mb-3">
                <div className={`p-2 rounded-full ${feature.bgColor}`}>
                  <feature.icon className={`w-5 h-5 ${feature.color}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                  <p className="text-sm text-gray-500">{feature.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Features List */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">✨ Features Included</h3>
          <div className="grid md:grid-cols-2 gap-3">
            {[
              'Instagram-style UI design',
              'Responsive mobile-first layout',
              'Interactive toggle switches',
              'Beautiful Heroicons',
              'Smooth animations',
              'Tailwind CSS styling',
              'React Router navigation',
              'Component-based architecture',
              'Settings state management',
              'Modern React hooks',
              'Accessibility features',
              'Cross-browser compatibility'
            ].map((feature, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-700">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="text-center space-y-4">
          <button
            onClick={() => navigate('/settings')}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200"
          >
            🚀 Try Settings Now
          </button>
          
          <div>
            <button
              onClick={() => navigate('/')}
              className="text-gray-600 hover:text-gray-800 font-medium"
            >
              ← Back to Home
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg">
          <p className="text-sm text-gray-600">
            🎨 Built with React, Tailwind CSS, and Heroicons
          </p>
        </div>
      </div>
    </div>
  );
};

export default SettingsDemo;