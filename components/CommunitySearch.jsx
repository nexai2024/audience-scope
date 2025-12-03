'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiSearch, FiUsers, FiMessageCircle, FiExternalLink, FiFilter, FiTrendingUp } = FiIcons;

const CommunitySearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [communities, setCommunities] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const platforms = [
    { id: 'all', name: 'All Platforms', icon: FiSearch },
    { id: 'reddit', name: 'Reddit', icon: FiMessageCircle },
    { id: 'facebook', name: 'Facebook Groups', icon: FiUsers },
    { id: 'linkedin', name: 'LinkedIn Groups', icon: FiUsers },
    { id: 'discord', name: 'Discord Servers', icon: FiMessageCircle }
  ];

  useEffect(() => {
    // Load initial communities based on personas
    loadCommunities();
  }, []);

  const loadCommunities = async () => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const mockCommunities = [
        {
          id: 1,
          name: 'r/ProjectManagement',
          platform: 'reddit',
          members: 285000,
          description: 'A community for project managers to share tips, tools, and experiences.',
          relevanceScore: 95,
          activity: 'Very High',
          url: 'https://reddit.com/r/ProjectManagement',
          tags: ['productivity', 'management', 'tools'],
          recentPosts: 1247
        },
        {
          id: 2,
          name: 'Small Business Owners Network',
          platform: 'facebook',
          members: 156000,
          description: 'Connect with fellow entrepreneurs and small business owners.',
          relevanceScore: 88,
          activity: 'High',
          url: 'https://facebook.com/groups/smallbusinessowners',
          tags: ['entrepreneurship', 'networking', 'growth'],
          recentPosts: 892
        },
        {
          id: 3,
          name: 'Freelance Designers Hub',
          platform: 'discord',
          members: 45000,
          description: 'Real-time chat for freelance designers to collaborate and share resources.',
          relevanceScore: 92,
          activity: 'Very High',
          url: 'https://discord.gg/freelancedesign',
          tags: ['design', 'freelance', 'creative'],
          recentPosts: 2156
        },
        {
          id: 4,
          name: 'Marketing Professionals',
          platform: 'linkedin',
          members: 89000,
          description: 'Professional network for marketing managers and directors.',
          relevanceScore: 85,
          activity: 'Medium',
          url: 'https://linkedin.com/groups/marketing-professionals',
          tags: ['marketing', 'professional', 'career'],
          recentPosts: 432
        },
        {
          id: 5,
          name: 'r/Entrepreneur',
          platform: 'reddit',
          members: 1200000,
          description: 'The largest entrepreneurship community on Reddit.',
          relevanceScore: 78,
          activity: 'Very High',
          url: 'https://reddit.com/r/Entrepreneur',
          tags: ['startup', 'business', 'entrepreneurship'],
          recentPosts: 3421
        },
        {
          id: 6,
          name: 'Remote Work Community',
          platform: 'facebook',
          members: 78000,
          description: 'Tips and discussions for remote workers and digital nomads.',
          relevanceScore: 82,
          activity: 'High',
          url: 'https://facebook.com/groups/remotework',
          tags: ['remote', 'work', 'productivity'],
          recentPosts: 567
        }
      ];

      setCommunities(mockCommunities);
      setIsLoading(false);
    }, 1500);
  };

  const filteredCommunities = communities.filter(community => {
    const matchesSearch = community.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         community.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         community.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesPlatform = selectedPlatform === 'all' || community.platform === selectedPlatform;
    
    return matchesSearch && matchesPlatform;
  });

  const getPlatformIcon = (platform) => {
    switch (platform) {
      case 'reddit': return '🔴';
      case 'facebook': return '📘';
      case 'linkedin': return '💼';
      case 'discord': return '💬';
      default: return '🌐';
    }
  };

  const getActivityColor = (activity) => {
    switch (activity) {
      case 'Very High': return 'text-green-600 bg-green-100';
      case 'High': return 'text-blue-600 bg-blue-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Discover Relevant Communities
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Find social media groups, forums, and communities where your target audience is most active.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <SafeIcon 
                  icon={FiSearch} 
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" 
                />
                <input
                  type="text"
                  placeholder="Search communities by name, description, or tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="md:w-64">
              <select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {platforms.map(platform => (
                  <option key={platform.id} value={platform.id}>
                    {platform.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="text-center py-12">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full mx-auto mb-4"
            />
            <p className="text-gray-600">Searching for relevant communities...</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                Found {filteredCommunities.length} Communities
              </h2>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <SafeIcon icon={FiFilter} />
                <span>Sorted by relevance</span>
              </div>
            </div>

            <div className="grid gap-6">
              {filteredCommunities.map((community, index) => (
                <motion.div
                  key={community.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 * index }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{getPlatformIcon(community.platform)}</span>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{community.name}</h3>
                        <p className="text-gray-600 capitalize">{community.platform}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <div className="text-2xl font-bold text-indigo-600">
                          {community.relevanceScore}%
                        </div>
                        <div className="text-sm text-gray-500">Relevance</div>
                      </div>
                      <a
                        href={community.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                      >
                        <SafeIcon icon={FiExternalLink} className="text-lg" />
                      </a>
                    </div>
                  </div>

                  <p className="text-gray-600 mb-4 leading-relaxed">
                    {community.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 mb-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <SafeIcon icon={FiUsers} />
                      <span>{community.members.toLocaleString()} members</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <SafeIcon icon={FiMessageCircle} />
                      <span>{community.recentPosts} recent posts</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <SafeIcon icon={FiTrendingUp} />
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getActivityColor(community.activity)}`}>
                        {community.activity} Activity
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {community.tags.map((tag, tagIndex) => (
                      <span
                        key={tagIndex}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default CommunitySearch;