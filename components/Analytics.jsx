'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { useQuery } from 'convex/react';
import { api } from '../convex/_generated/api';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const {
  FiBarChart2,
  FiUsers,
  FiTrendingUp,
  FiTarget,
  FiMessageSquare,
  FiDollarSign,
  FiActivity,
  FiFilter,
  FiCalendar,
  FiDownload,
  FiPieChart,
} = FiIcons;

const Analytics = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [dateRange, setDateRange] = useState('30d');
  const [error, setError] = useState('');

  // Queries
  const user = useQuery(api.myFunctions.getCurrentUser);
  const userProjects = useQuery(api.myFunctions.getUserProjects);
  const contentSummary = useQuery(api.contentAnalysis.getContentSummary,
    selectedProject ? { projectId: selectedProject._id } : 'skip'
  );

  // Mock data for analytics (would be replaced with real analytics functions)
  const analyticsData = {
    overall: {
      totalProjects: userProjects?.length || 0,
      totalPersonas: 45,
      totalCommunities: 234,
      totalPostsAnalyzed: 1589,
      highValueOpportunities: 234,
      totalCost: 456.78,
    },
    trends: {
      projectGrowth: [
        { date: '2024-01', projects: 12 },
        { date: '2024-02', projects: 18 },
        { date: '2024-03', projects: 25 },
        { date: '2024-04', projects: 32 },
        { date: '2024-05', projects: 41 },
        { date: '2024-06', projects: 48 },
      ],
      opportunityScore: [
        { month: 'Jan', score: 65 },
        { month: 'Feb', score: 72 },
        { month: 'Mar', score: 78 },
        { month: 'Apr', score: 82 },
        { month: 'May', score: 87 },
        { month: 'Jun', score: 91 },
      ],
    },
    topPerformingProjects: userProjects?.slice(0, 5).map(project => ({
      ...project,
      personas: Math.floor(Math.random() * 10) + 3,
      communities: Math.floor(Math.random() * 50) + 10,
      posts: Math.floor(Math.random() * 100) + 20,
      opportunityScore: Math.floor(Math.random() * 30) + 70,
      cost: Math.random() * 50 + 20,
    })) || [],
    sentimentDistribution: {
      problem_pain_point: 34,
      feature_request: 28,
      recommendation: 22,
      complaint: 11,
      neutral: 5,
    },
  };

  const dateRanges = [
    { id: '7d', name: 'Last 7 days' },
    { id: '30d', name: 'Last 30 days' },
    { id: '90d', name: 'Last 90 days' },
    { id: '1y', name: 'Last year' },
  ];

  useEffect(() => {
    if (userProjects && userProjects.length > 0 && !selectedProject) {
      setSelectedProject(userProjects[0]);
    }
  }, [userProjects]);

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'problem_pain_point': return 'bg-red-500';
      case 'feature_request': return 'bg-blue-500';
      case 'recommendation': return 'bg-green-500';
      case 'complaint': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getSentimentLabel = (sentiment) => {
    const labels: Record<string, string> = {
      problem_pain_point: 'Pain Points',
      feature_request: 'Feature Requests',
      recommendation: 'Recommendations',
      complaint: 'Complaints',
      neutral: 'Neutral',
    };
    return labels[sentiment] || sentiment;
  };

  // Authentication check
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <SafeIcon icon={FiAlertCircle} className="text-yellow-600 text-2xl mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-yellow-800 mb-2">Authentication Required</h2>
          <p className="text-yellow-700">Please sign in to view analytics and reports.</p>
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
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Analytics & Reporting
            </h1>
            <p className="text-xl text-gray-600">
              Track performance, ROI, and usage insights across all your projects.
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              {dateRanges.map(range => (
                <option key={range.id} value={range.id}>
                  {range.name}
                </option>
              ))}
            </select>
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center">
              <SafeIcon icon={FiDownload} className="mr-2" />
              Export Report
            </button>
          </div>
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

        {/* Overall Statistics */}
        <div className="grid md:grid-cols-5 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl opacity-80">📊</span>
              <SafeIcon icon={FiBarChart2} className="text-white opacity-80" />
            </div>
            <div className="text-3xl font-bold mb-1">{analyticsData.overall.totalProjects}</div>
            <div className="text-blue-100">Total Projects</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl opacity-80">👥</span>
              <SafeIcon icon={FiUsers} className="text-white opacity-80" />
            </div>
            <div className="text-3xl font-bold mb-1">{analyticsData.overall.totalPersonas}</div>
            <div className="text-purple-100">AI Personas Generated</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl opacity-80">🎯</span>
              <SafeIcon icon={FiTarget} className="text-white opacity-80" />
            </div>
            <div className="text-3xl font-bold mb-1">{analyticsData.overall.highValueOpportunities}</div>
            <div className="text-green-100">High-Value Opportunities</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl opacity-80">💬</span>
              <SafeIcon icon={FiMessageSquare} className="text-white opacity-80" />
            </div>
            <div className="text-3xl font-bold mb-1">{analyticsData.overall.totalPostsAnalyzed}</div>
            <div className="text-orange-100">Posts Analyzed</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl opacity-80">💰</span>
              <SafeIcon icon={FiDollarSign} className="text-white opacity-80" />
            </div>
            <div className="text-3xl font-bold mb-1">${analyticsData.overall.totalCost.toFixed(2)}</div>
            <div className="text-red-100">Total AI Costs</div>
          </motion.div>
        </div>

        {/* Charts Row */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Project Growth Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Growth</h3>
            <div className="h-64 flex items-end">
              {analyticsData.trends.projectGrowth.map((data, index) => (
                <div
                  key={data.date}
                  className="flex-1 flex flex-col items-center"
                  style={{ marginLeft: index === 0 ? '0' : '1px' }}
                >
                  <div
                    className="w-full bg-indigo-500 rounded-t"
                    style={{ height: `${(data.projects / Math.max(...analyticsData.trends.projectGrowth.map(d => d.projects))) * 100}%` }}
                  />
                  <span className="text-xs text-gray-600 mt-2">{data.date}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Opportunity Score Trend */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Average Opportunity Score</h3>
            <div className="h-64 flex items-end">
              <div className="w-full h-48 relative">
                {analyticsData.trends.opportunityScore.map((data, index) => (
                  <div
                    key={data.month}
                    className="absolute"
                    style={{
                      left: `${(index / (analyticsData.trends.opportunityScore.length - 1)) * 100}%`,
                      width: `${100 / analyticsData.trends.opportunityScore.length}%`,
                      bottom: 0,
                    }}
                  >
                    <div
                      className="w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t"
                      style={{ height: `${(data.score / 100) * 100}%` }}
                    />
                    <span className="text-xs text-gray-600 absolute -top-5 left-1/2 transform -translate-x-1/2">
                      {data.month}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Sentiment Analysis */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Sentiment Analysis</h3>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Pie Chart */}
            <div className="h-64 flex items-center justify-center">
              <div className="relative">
                <svg className="w-64 h-64 transform -rotate-90">
                  {Object.entries(analyticsData.sentimentDistribution).map(([sentiment, value], index, array) => {
                    const percentage = value / Object.values(analyticsData.sentimentDistribution).reduce((a, b) => a + b, 0);
                    const angle = percentage * 360;
                    const previousAngle = array.slice(0, index).reduce((sum, [prevValue]) => {
                      const prevPercentage = prevValue / Object.values(analyticsData.sentimentDistribution).reduce((a, b) => a + b, 0);
                      return sum + prevPercentage;
                    }, 0) * 360;

                    return (
                      <div
                        key={sentiment}
                        className="absolute w-64 h-64"
                        style={{
                          clipPath: `polygon(50% 50%, 50% 0%, ${50 + Math.cos((previousAngle - 90) * Math.PI / 180)}% ${50 + Math.sin((previousAngle - 90) * Math.PI / 180)}%, ${50 + Math.cos((previousAngle + angle - 90) * Math.PI / 180)}% ${50 + Math.sin((previousAngle + angle - 90) * Math.PI / 180)}%)`,
                          backgroundColor: getSentimentColor(sentiment),
                          transform: `rotate(${previousAngle}deg)`,
                        }}
                      />
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-3">
              {Object.entries(analyticsData.sentimentDistribution).map(([sentiment, value]) => (
                <div key={sentiment} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: getSentimentColor(sentiment) }}
                    />
                    <span className="text-sm text-gray-700">{getSentimentLabel(sentiment)}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900">{value}</div>
                    <div className="text-xs text-gray-500">
                      {((value / Object.values(analyticsData.sentimentDistribution).reduce((a, b) => a + b, 0)) * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Top Performing Projects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Performing Projects</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Project</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Personas</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Communities</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Posts</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Opportunity</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Cost</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData.topPerformingProjects.map((project, index) => (
                  <tr key={project._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div>
                        <div className="font-medium text-gray-900">{project.name}</div>
                        <div className="text-sm text-gray-500 line-clamp-1">{project.description}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900">{project.personas}</td>
                    <td className="py-3 px-4 text-sm text-gray-900">{project.communities}</td>
                    <td className="py-3 px-4 text-sm text-gray-900">{project.posts}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <SafeIcon icon={FiTrendingUp} className="text-green-600 mr-1" />
                        <span className="text-sm font-medium text-gray-900">{project.opportunityScore}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900">${project.cost.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Analytics;