'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiMessageCircle, FiHeart, FiShare2, FiExternalLink, FiFilter, FiStar, FiClock, FiUser } = FiIcons;

const ContentCuration = () => {
  const [posts, setPosts] = useState([]);
  const [selectedCommunity, setSelectedCommunity] = useState('all');
  const [selectedSentiment, setSelectedSentiment] = useState('all');
  const [isLoading, setIsLoading] = useState(false);

  const communities = [
    { id: 'all', name: 'All Communities' },
    { id: 'reddit-pm', name: 'r/ProjectManagement' },
    { id: 'facebook-sbo', name: 'Small Business Owners Network' },
    { id: 'discord-fd', name: 'Freelance Designers Hub' },
    { id: 'linkedin-mp', name: 'Marketing Professionals' }
  ];

  const sentiments = [
    { id: 'all', name: 'All Posts' },
    { id: 'problem', name: 'Problem/Pain Point' },
    { id: 'request', name: 'Feature Request' },
    { id: 'recommendation', name: 'Seeking Recommendations' },
    { id: 'complaint', name: 'Complaint/Frustration' }
  ];

  useEffect(() => {
    loadPosts();
  }, [selectedCommunity, selectedSentiment]);

  const loadPosts = () => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const mockPosts = [
        {
          id: 1,
          author: 'sarah_m_2024',
          community: 'r/ProjectManagement',
          title: 'Struggling with team coordination across time zones - any tool recommendations?',
          content: 'Our team is spread across 4 different time zones and we\'re having a hard time staying coordinated. Current tools feel clunky and notifications are overwhelming. Looking for something simple but effective.',
          timestamp: new Date(2024, 0, 15, 14, 30),
          engagement: { likes: 47, comments: 23, shares: 8 },
          sentiment: 'problem',
          relevanceScore: 94,
          tags: ['coordination', 'remote-work', 'tools'],
          platform: 'reddit',
          url: 'https://reddit.com/r/ProjectManagement/posts/123'
        },
        {
          id: 2,
          author: 'mike_biz_owner',
          community: 'Small Business Owners Network',
          title: 'Budget-friendly project management for small teams?',
          content: 'Running a 8-person team and need something that won\'t break the bank. Most solutions seem overpriced for small businesses. What are you all using?',
          timestamp: new Date(2024, 0, 14, 9, 15),
          engagement: { likes: 32, comments: 15, shares: 4 },
          sentiment: 'recommendation',
          relevanceScore: 89,
          tags: ['budget', 'small-business', 'team-management'],
          platform: 'facebook',
          url: 'https://facebook.com/groups/smallbusiness/posts/456'
        },
        {
          id: 3,
          author: 'designer_emily',
          community: 'Freelance Designers Hub',
          title: 'Client keeps changing scope - need better project tracking',
          content: 'Anyone else dealing with scope creep? I need a way to track changes and communicate impact to timeline and budget clearly to clients.',
          timestamp: new Date(2024, 0, 13, 16, 45),
          engagement: { likes: 28, comments: 19, shares: 6 },
          sentiment: 'problem',
          relevanceScore: 92,
          tags: ['scope-creep', 'client-management', 'freelance'],
          platform: 'discord',
          url: 'https://discord.com/channels/freelance/789'
        },
        {
          id: 4,
          author: 'marketing_pro_jane',
          community: 'Marketing Professionals',
          title: 'Campaign tracking across multiple channels is a nightmare',
          content: 'Managing campaigns across social, email, and web is becoming impossible to track manually. Need integrated solution that doesn\'t require a data science degree.',
          timestamp: new Date(2024, 0, 12, 11, 20),
          engagement: { likes: 56, comments: 31, shares: 12 },
          sentiment: 'complaint',
          relevanceScore: 87,
          tags: ['campaign-management', 'multi-channel', 'analytics'],
          platform: 'linkedin',
          url: 'https://linkedin.com/posts/marketing-pro-789'
        },
        {
          id: 5,
          author: 'startup_founder_alex',
          community: 'r/ProjectManagement',
          title: 'Simple kanban board that integrates with everything?',
          content: 'Love kanban methodology but tired of switching between 5 different tools. Need something that plays nice with our existing stack - Slack, Google Workspace, etc.',
          timestamp: new Date(2024, 0, 11, 8, 30),
          engagement: { likes: 41, comments: 27, shares: 9 },
          sentiment: 'request',
          relevanceScore: 91,
          tags: ['kanban', 'integration', 'workflow'],
          platform: 'reddit',
          url: 'https://reddit.com/r/ProjectManagement/posts/101112'
        },
        {
          id: 6,
          author: 'remote_team_lead',
          community: 'Small Business Owners Network',
          title: 'Team feels disconnected working remotely',
          content: 'Since going remote, team collaboration has suffered. People work in silos and we\'re missing the spontaneous communication we had in office. How do you keep remote teams connected?',
          timestamp: new Date(2024, 0, 10, 13, 10),
          engagement: { likes: 38, comments: 22, shares: 7 },
          sentiment: 'problem',
          relevanceScore: 85,
          tags: ['remote-team', 'collaboration', 'communication'],
          platform: 'facebook',
          url: 'https://facebook.com/groups/smallbusiness/posts/131415'
        }
      ];

      let filteredPosts = mockPosts;

      if (selectedCommunity !== 'all') {
        const communityName = communities.find(c => c.id === selectedCommunity)?.name;
        filteredPosts = filteredPosts.filter(post => post.community === communityName);
      }

      if (selectedSentiment !== 'all') {
        filteredPosts = filteredPosts.filter(post => post.sentiment === selectedSentiment);
      }

      setPosts(filteredPosts);
      setIsLoading(false);
    }, 1000);
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'problem': return 'bg-red-100 text-red-700';
      case 'request': return 'bg-blue-100 text-blue-700';
      case 'recommendation': return 'bg-green-100 text-green-700';
      case 'complaint': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getSentimentLabel = (sentiment) => {
    const sentimentObj = sentiments.find(s => s.id === sentiment);
    return sentimentObj ? sentimentObj.name : sentiment;
  };

  const getPlatformIcon = (platform) => {
    switch (platform) {
      case 'reddit': return '🔴';
      case 'facebook': return '📘';
      case 'linkedin': return '💼';
      case 'discord': return '💬';
      default: return '🌐';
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
            Content Curation & Analysis
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover posts and discussions from your target communities that highlight user needs and pain points.
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Community
              </label>
              <select
                value={selectedCommunity}
                onChange={(e) => setSelectedCommunity(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {communities.map(community => (
                  <option key={community.id} value={community.id}>
                    {community.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content Type
              </label>
              <select
                value={selectedSentiment}
                onChange={(e) => setSelectedSentiment(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {sentiments.map(sentiment => (
                  <option key={sentiment.id} value={sentiment.id}>
                    {sentiment.name}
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
            <p className="text-gray-600">Analyzing community content...</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                {posts.length} Relevant Posts Found
              </h2>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <SafeIcon icon={FiStar} />
                <span>Sorted by relevance score</span>
              </div>
            </div>

            <div className="space-y-6">
              {posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 * index }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">{getPlatformIcon(post.platform)}</span>
                      <div>
                        <div className="flex items-center space-x-2">
                          <SafeIcon icon={FiUser} className="text-gray-400 text-sm" />
                          <span className="font-medium text-gray-900">{post.author}</span>
                          <span className="text-gray-400">•</span>
                          <span className="text-sm text-gray-500">{post.community}</span>
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          <SafeIcon icon={FiClock} className="text-gray-400 text-xs" />
                          <span className="text-xs text-gray-500">
                            {format(post.timestamp, 'MMM dd, yyyy • h:mm a')}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <div className="text-lg font-bold text-indigo-600">
                          {post.relevanceScore}%
                        </div>
                        <div className="text-xs text-gray-500">Relevance</div>
                      </div>
                      <a
                        href={post.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                      >
                        <SafeIcon icon={FiExternalLink} />
                      </a>
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    {post.content}
                  </p>

                  {/* Tags and Sentiment */}
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSentimentColor(post.sentiment)}`}>
                      {getSentimentLabel(post.sentiment)}
                    </span>
                    {post.tags.map((tag, tagIndex) => (
                      <span
                        key={tagIndex}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {/* Engagement */}
                  <div className="flex items-center space-x-6 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <SafeIcon icon={FiHeart} />
                      <span>{post.engagement.likes}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <SafeIcon icon={FiMessageCircle} />
                      <span>{post.engagement.comments}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <SafeIcon icon={FiShare2} />
                      <span>{post.engagement.shares}</span>
                    </div>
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

export default ContentCuration;