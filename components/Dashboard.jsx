'use client';
import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiTarget, FiUsers, FiSearch, FiBookOpen, FiTrendingUp, FiArrowRight } = FiIcons;

const Dashboard = () => {
  const features = [
    {
      icon: FiBookOpen,
      title: 'Product Description',
      description: 'Input your product or app description to get started with audience analysis',
      link: '/project-input',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: FiUsers,
      title: 'Generate Personas',
      description: 'Create detailed user personas with demographics, interests, and pain points',
      link: '/personas',
      color: 'from-purple-500 to-purple-600'
    },
    {
      icon: FiSearch,
      title: 'Find Communities',
      description: 'Discover relevant social media groups, subreddits, and forums',
      link: '/communities',
      color: 'from-green-500 to-green-600'
    },
    {
      icon: FiTrendingUp,
      title: 'Content Curation',
      description: 'Analyze posts and discussions to identify potential customers',
      link: '/content',
      color: 'from-orange-500 to-orange-600'
    }
  ];

  const stats = [
    { label: 'Personas Generated', value: '2,847', change: '+12%' },
    { label: 'Communities Found', value: '1,293', change: '+8%' },
    { label: 'Content Analyzed', value: '15,672', change: '+24%' },
    { label: 'Active Projects', value: '156', change: '+16%' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text text-transparent mb-6">
          Discover Your Perfect Audience
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Use AI-powered insights to define target audiences, generate detailed personas, and find the right communities for your product or service.
        </p>
      </motion.div>

      {/* Stats Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16"
      >
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
            <div className="text-sm text-gray-500 mb-2">{stat.label}</div>
            <div className="text-xs text-green-600 font-medium">{stat.change}</div>
          </div>
        ))}
      </motion.div>

      {/* Features Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="grid md:grid-cols-2 lg:grid-cols-2 gap-8 mb-16"
      >
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 * index }}
            whileHover={{ scale: 1.02 }}
            className="group"
          >
            <Link href={feature.link}>
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 h-full">
                <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <SafeIcon icon={feature.icon} className="text-white text-xl" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-indigo-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                  {feature.description}
                </p>
                <div className="flex items-center text-indigo-600 font-medium group-hover:translate-x-2 transition-transform duration-300">
                  Get Started
                  <SafeIcon icon={FiArrowRight} className="ml-2" />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* CTA Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 md:p-12 text-center text-white"
      >
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Ready to Find Your Audience?
        </h2>
        <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
          Start by describing your product and let our AI help you discover your ideal customers.
        </p>
        <Link
          href="/project-input"
          className="inline-flex items-center px-8 py-4 bg-white text-indigo-600 font-semibold rounded-xl hover:bg-gray-50 transition-colors duration-200 shadow-lg"
        >
          Start Analysis
          <SafeIcon icon={FiArrowRight} className="ml-2" />
        </Link>
      </motion.div>
    </div>
  );
};

export default Dashboard;