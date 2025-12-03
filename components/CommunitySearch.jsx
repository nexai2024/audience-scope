'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiSearch, FiUsers, FiMessageCircle, FiExternalLink, FiFilter, FiTrendingUp, FiPlus, FiAlertCircle, FiRefreshCw } = FiIcons;

const CommunitySearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [selectedProject, setSelectedProject] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Queries
  const user = useQuery(api.myFunctions.getCurrentUser);
  const userProjects = useQuery(api.myFunctions.getUserProjects);

  // Mutations
  const searchCommunities = useMutation(api.communitySearch.searchCommunities);
  const getTrendingCommunities = useMutation(api.communitySearch.getTrendingCommunities);

  // Filter projects that have completed analysis
  const analyzedProjects = userProjects?.filter(project =>
    (project.status === 'analyzed' || project.status === 'personas_generated') && project.analysis
  ) || [];

  // Communities for selected project
  const projectCommunities = useQuery(api.communities.getCommunitiesByProject,
    selectedProject ? { projectId: selectedProject._id } : 'skip'
  );

  const platforms = [
    { id: 'all', name: 'All Platforms', icon: FiSearch },
    { id: 'reddit', name: 'Reddit', icon: FiMessageCircle },
    { id: 'facebook', name: 'Facebook Groups', icon: FiUsers },
    { id: 'linkedin', name: 'LinkedIn Groups', icon: FiUsers },
    { id: 'discord', name: 'Discord Servers', icon: FiMessageCircle }
  ];

  useEffect(() => {
    if (analyzedProjects.length > 0 && !selectedProject) {
      setSelectedProject(analyzedProjects[0]);
    }
  }, [analyzedProjects]);

  const handleSearch = async () => {
    if (!selectedProject) {
      setError('Please select a project first');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await searchCommunities({
        projectId: selectedProject._id,
        query: searchQuery || undefined,
        platforms: selectedPlatform === 'all' ? undefined : [selectedPlatform],
        limit: 25,
      });

      if (!result.success) {
        throw new Error('Search failed');
      }

      // Refetch communities to get updated data
      // The communities will be automatically updated via the query
    } catch (error) {
      console.error('Community search failed:', error);
      setError(error instanceof Error ? error.message : 'Failed to search communities');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTrending = async () => {
    if (!selectedProject) {
      setError('Please select a project first');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await getTrendingCommunities({
        projectId: selectedProject._id,
        limit: 20,
      });

      if (!result.success) {
        throw new Error('Failed to get trending communities');
      }
    } catch (error) {
      console.error('Failed to get trending communities:', error);
      setError(error instanceof Error ? error.message : 'Failed to get trending communities');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedProject && projectCommunities?.length === 0) {
      handleTrending();
    }
  }, [selectedProject]);

  const filteredCommunities = projectCommunities?.filter(community => {
    const matchesSearch = !searchQuery ||
      community.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      community.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      community.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesPlatform = selectedPlatform === 'all' || community.platform === selectedPlatform;

    return matchesSearch && matchesPlatform;
  }) || [];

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

  // Authentication check
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <SafeIcon icon={FiAlertCircle} className="text-yellow-600 text-2xl mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-yellow-800 mb-2">Authentication Required</h2>
          <p className="text-yellow-700">Please sign in to discover communities for your projects.</p>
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
            Discover Relevant Communities
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Find social media groups, forums, and communities where your target audience is most active using AI-powered search.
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

          {analyzedProjects.length === 0 ? (
            <div className="text-center py-8">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <SafeIcon icon={FiAlertCircle} className="text-yellow-600 text-2xl mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">No Analyzed Projects Found</h3>
                <p className="text-yellow-700 mb-4">
                  You need to complete a product analysis first before discovering communities.
                </p>
                <a
                  href="/project-input"
                  className="inline-flex items-center bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <SafeIcon icon={FiPlus} className="mr-2" />
                  Analyze Product
                </a>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              {analyzedProjects.map((project) => (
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
                  {project.category && (
                    <span className="inline-block mt-2 px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs">
                      {project.category}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search and Filters */}
        {selectedProject && (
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
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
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
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSearch}
                  disabled={isLoading}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 disabled:opacity-50 flex items-center"
                >
                  <SafeIcon icon={FiSearch} className="mr-2" />
                  {isLoading ? 'Searching...' : 'Search'}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleTrending}
                  disabled={isLoading}
                  className="bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 disabled:opacity-50 flex items-center"
                >
                  <SafeIcon icon={FiTrendingUp} className="mr-2" />
                  Trending
                </motion.button>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {!selectedProject ? (
          <div className="text-center py-12">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8">
              <SafeIcon icon={FiAlertCircle} className="text-gray-400 text-4xl mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Select a Project to Get Started</h3>
              <p className="text-gray-500">Choose a project above to discover relevant communities for your target audience.</p>
            </div>
          </div>
        ) : isLoading ? (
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
                {selectedProject && <span className="text-lg font-normal text-gray-600"> for "{selectedProject.name}"</span>}
              </h2>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <SafeIcon icon={FiFilter} />
                <span>Sorted by relevance</span>
              </div>
            </div>

            {filteredCommunities.length === 0 ? (
              <div className="text-center py-12">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-8">
                  <SafeIcon icon={FiSearch} className="text-gray-400 text-4xl mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">No Communities Found</h3>
                  <p className="text-gray-500 mb-4">Try adjusting your search criteria or browse trending communities.</p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleTrending}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    <SafeIcon icon={FiTrendingUp} className="mr-2" />
                    Browse Trending Communities
                  </motion.button>
                </div>
              </div>
            ) : (
              <div className="grid gap-6">
                {filteredCommunities.map((community, index) => (
                  <motion.div
                    key={community._id}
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
                            {Math.round(community.relevanceScore * 100)}%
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
                        <span>{community.memberCount?.toLocaleString() || 'N/A'} members</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <SafeIcon icon={FiTrendingUp} />
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getActivityColor(community.activityLevel)}`}>
                          {community.activityLevel?.replace('_', ' ')} Activity
                        </span>
                      </div>
                      {community.category && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                            {community.category}
                          </span>
                        </div>
                      )}
                    </div>

                    {community.tags && community.tags.length > 0 && (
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
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default CommunitySearch;