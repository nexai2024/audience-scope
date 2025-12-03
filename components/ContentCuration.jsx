'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiMessageCircle, FiHeart, FiShare2, FiExternalLink, FiFilter, FiStar, FiClock, FiUser, FiAlertCircle, FiPlay, FiTrendingUp, FiTarget } = FiIcons;

const ContentCuration = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCommunity, setSelectedCommunity] = useState('all');
  const [selectedSentiment, setSelectedSentiment] = useState('all');
  const [selectedBusinessValue, setSelectedBusinessValue] = useState('all');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');

  // Queries
  const user = useQuery(api.myFunctions.getCurrentUser);
  const userProjects = useQuery(api.myFunctions.getUserProjects);
  const projectCommunities = useQuery(api.communities.getCommunitiesByProject,
    selectedProject ? { projectId: selectedProject._id } : 'skip'
  );
  const analyzedPosts = useQuery(api.contentAnalysis.getAnalyzedPosts,
    selectedProject ? {
      projectId: selectedProject._id,
      sentiment: selectedSentiment === 'all' ? undefined : selectedSentiment,
      businessValue: selectedBusinessValue === 'all' ? undefined : selectedBusinessValue,
      limit: 50
    } : 'skip'
  );
  const highValueOpportunities = useQuery(api.contentAnalysis.getHighValueOpportunities,
    selectedProject ? { projectId: selectedProject._id, limit: 10 } : 'skip'
  );
  const contentSummary = useQuery(api.contentAnalysis.getContentSummary,
    selectedProject ? { projectId: selectedProject._id } : 'skip'
  );

  // Mutations
  const analyzeCommunityContent = useMutation(api.contentAnalysis.analyzeCommunityContent);

  // Filter projects that have communities discovered
  const projectsWithCommunities = userProjects?.filter(project => {
    const communities = projectCommunities?.filter(c => c.projectId === project._id) || [];
    return communities.length > 0;
  }) || [];

  const sentiments = [
    { id: 'all', name: 'All Posts' },
    { id: 'problem_pain_point', name: 'Problem/Pain Point' },
    { id: 'feature_request', name: 'Feature Request' },
    { id: 'recommendation', name: 'Recommendation' },
    { id: 'complaint', name: 'Complaint' },
    { id: 'neutral', name: 'Neutral' }
  ];

  const businessValues = [
    { id: 'all', name: 'All Business Value' },
    { id: 'high', name: 'High Value' },
    { id: 'medium', name: 'Medium Value' },
    { id: 'low', name: 'Low Value' }
  ];

  useEffect(() => {
    if (projectsWithCommunities.length > 0 && !selectedProject) {
      setSelectedProject(projectsWithCommunities[0]);
    }
  }, [projectsWithCommunities]);

  const handleAnalyzeContent = async () => {
    if (!selectedProject) {
      setError('Please select a project first');
      return;
    }

    const communities = projectCommunities?.filter(c => c.projectId === selectedProject._id) || [];
    if (communities.length === 0) {
      setError('No communities found for this project');
      return;
    }

    setIsAnalyzing(true);
    setError('');

    try {
      const result = await analyzeCommunityContent({
        projectId: selectedProject._id,
        communityIds: communities.slice(0, 5).map(c => c._id), // Analyze top 5 communities
        maxPostsPerCommunity: 20,
      });

      if (!result.success) {
        throw new Error('Content analysis failed');
      }
    } catch (error) {
      console.error('Content analysis failed:', error);
      setError(error instanceof Error ? error.message : 'Failed to analyze content');
      } finally {
      setIsAnalyzing(false);
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'problem_pain_point': return 'bg-red-100 text-red-700';
      case 'feature_request': return 'bg-blue-100 text-blue-700';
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

  const getBusinessValueColor = (opportunityScore) => {
    if (opportunityScore >= 0.7) return 'bg-green-100 text-green-700';
    if (opportunityScore >= 0.4) return 'bg-yellow-100 text-yellow-700';
    return 'bg-gray-100 text-gray-700';
  };

  const getBusinessValueLabel = (opportunityScore) => {
    if (opportunityScore >= 0.7) return 'High Value';
    if (opportunityScore >= 0.4) return 'Medium Value';
    return 'Low Value';
  };

  // Authentication check
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <SafeIcon icon={FiAlertCircle} className="text-yellow-600 text-2xl mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-yellow-800 mb-2">Authentication Required</h2>
          <p className="text-yellow-700">Please sign in to analyze content from your communities.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI-Powered Content Analysis
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Analyze posts from your discovered communities to identify user needs, pain points, and business opportunities.
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4"
          >
            <div className="flex items-center space-x-2">
              <SafeIcon icon={FiAlertCircle} className="text-red-600" />
              <span className="text-red-800">{error}</span>
            </div>
          </motion.div>
        )}

        {/* Project Selection */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Project</h3>

          {projectsWithCommunities.length === 0 ? (
            <div className="text-center py-8">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <SafeIcon icon={FiAlertCircle} className="text-yellow-600 text-2xl mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">No Projects with Communities Found</h3>
                <p className="text-yellow-700 mb-4">
                  You need to discover communities for your projects first.
                </p>
                <a
                  href="/communities"
                  className="inline-flex items-center bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <SafeIcon icon={FiTarget} className="mr-2" />
                  Discover Communities
                </a>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              {projectsWithCommunities.map((project) => (
                <button
                  key={project._id}
                  onClick={() => setSelectedProject(project)}
                  className={`p-4 border-2 rounded-xl text-left transition-colors ${
                    selectedProject?._id === project._id
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  <h4 className="font-semibold text-gray-900">{project.name}</h4>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">{project.description}</p>
                  <div className="mt-2 flex items-center justify-between">
                    {project.category && (
                      <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs">
                        {project.category}
                      </span>
                    )}
                    <span className="text-xs text-gray-500">
                      {projectCommunities?.filter(c => c.projectId === project._id).length || 0} communities
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content Analysis Section */}
        {selectedProject && (
          <>
            {/* Analysis Summary */}
            {contentSummary && contentSummary.totalPosts > 0 && (
              <div className="grid md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">📊</span>
                    <SafeIcon icon={FiTrendingUp} className="text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{contentSummary.totalPosts}</div>
                  <div className="text-sm text-gray-600">Posts Analyzed</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">💎</span>
                    <SafeIcon icon={FiStar} className="text-yellow-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{contentSummary.highValueOpportunities}</div>
                  <div className="text-sm text-gray-600">High-Value Opportunities</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">🎯</span>
                    <SafeIcon icon={FiTarget} className="text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {Math.round((contentSummary.averageOpportunityScore || 0) * 100)}%
                  </div>
                  <div className="text-sm text-gray-600">Avg Opportunity Score</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">🔥</span>
                    <SafeIcon icon={FiMessageCircle} className="text-red-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {contentSummary.sentimentBreakdown['problem_pain_point'] || 0}
                  </div>
                  <div className="text-sm text-gray-600">Pain Points Found</div>
                </div>
              </div>
            )}

            {/* High-Value Opportunities */}
            {highValueOpportunities && highValueOpportunities.length > 0 && (
              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl border border-green-200 p-6 mb-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <SafeIcon icon={FiStar} className="mr-2 text-yellow-600" />
                  High-Value Opportunities ({highValueOpportunities.length})
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {highValueOpportunities.slice(0, 4).map((post) => (
                    <div key={post._id} className="bg-white rounded-lg p-4 border border-gray-200">
                      <h4 className="font-semibold text-gray-900 mb-2 line-clamp-2">{post.title}</h4>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{post.author.name}</span>
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                          {Math.round(post.opportunityScore * 100)}% opportunity
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Analyze Content Button */}
            {(!analyzedPosts || analyzedPosts.length === 0) && (
              <div className="text-center py-12 mb-8">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-8">
                  <SafeIcon icon={FiPlay} className="text-gray-400 text-4xl mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-4">No Content Analyzed Yet</h3>
                  <p className="text-gray-500 mb-6">
                    Analyze posts from your discovered communities to identify user needs and business opportunities.
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAnalyzeContent}
                    disabled={isAnalyzing}
                    className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center mx-auto"
                  >
                    <SafeIcon icon={FiPlay} className="mr-2" />
                    {isAnalyzing ? 'Analyzing Content...' : 'Analyze Community Content'}
                  </motion.button>
                </div>
              </div>
            )}

            {/* Filters */}
            {analyzedPosts && analyzedPosts.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
                <div className="grid md:grid-cols-3 gap-4">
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
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Value
                    </label>
                    <select
                      value={selectedBusinessValue}
                      onChange={(e) => setSelectedBusinessValue(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      {businessValues.map(value => (
                        <option key={value.id} value={value.id}>
                          {value.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleAnalyzeContent}
                      disabled={isAnalyzing}
                      className="w-full bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center"
                    >
                      <SafeIcon icon={FiPlay} className="mr-2" />
                      {isAnalyzing ? 'Analyzing...' : 'Analyze More Content'}
                    </motion.button>
                  </div>
                </div>
              </div>
            )}

            {/* Results */}
            {isAnalyzing ? (
              <div className="text-center py-12">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full mx-auto mb-4"
                />
                <p className="text-gray-600">Analyzing community content with AI...</p>
              </div>
            ) : analyzedPosts && analyzedPosts.length > 0 ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {analyzedPosts.length} Analyzed Posts
                    {selectedProject && <span className="text-lg font-normal text-gray-600"> for "{selectedProject.name}"</span>}
                  </h2>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <SafeIcon icon={FiStar} />
                    <span>Sorted by opportunity score</span>
                  </div>
                </div>

                <div className="space-y-6">
                  {analyzedPosts.map((post, index) => (
                    <motion.div
                      key={post._id}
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
                              <span className="font-medium text-gray-900">{post.author.name}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="text-right">
                            <div className="text-lg font-bold text-indigo-600">
                              {Math.round(post.opportunityScore * 100)}%
                            </div>
                            <div className="text-xs text-gray-500">Opportunity</div>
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
                        {post.content.length > 300 ? `${post.content.substring(0, 300)}...` : post.content}
                      </p>

                      {/* Tags and Analysis */}
                      <div className="flex flex-wrap items-center gap-3 mb-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSentimentColor(post.sentiment)}`}>
                          {getSentimentLabel(post.sentiment)}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getBusinessValueColor(post.opportunityScore)}`}>
                          {getBusinessValueLabel(post.opportunityScore)}
                        </span>
                        {post.keywords.slice(0, 3).map((keyword, keywordIndex) => (
                          <span
                            key={keywordIndex}
                            className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs"
                          >
                            #{keyword}
                          </span>
                        ))}
                      </div>

                      {/* Engagement */}
                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <SafeIcon icon={FiHeart} />
                          <span>{post.engagementMetrics.likes}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <SafeIcon icon={FiMessageCircle} />
                          <span>{post.engagementMetrics.comments}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <SafeIcon icon={FiClock} />
                          <span>{format(post.postedAt, 'MMM dd, yyyy')}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-8">
                  <SafeIcon icon={FiFilter} className="text-gray-400 text-4xl mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">No Posts Match Current Filters</h3>
                  <p className="text-gray-500 mb-4">Try adjusting your filters to see more content.</p>
                  <button
                    onClick={() => {
                      setSelectedSentiment('all');
                      setSelectedBusinessValue('all');
                    }}
                    className="text-indigo-600 hover:text-indigo-800 font-medium"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
};

export default ContentCuration;