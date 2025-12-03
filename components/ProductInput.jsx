'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiSend, FiLoader, FiCheck, FiAlertCircle } = FiIcons;

const ProductInput = () => {
  const [productDescription, setProductDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [insights, setInsights] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productDescription.trim()) return;

    setIsAnalyzing(true);
    
    // Simulate AI analysis
    setTimeout(() => {
      setInsights({
        category: 'Productivity Software',
        targetMarket: 'Small to Medium Businesses',
        keyFeatures: ['Task Management', 'Team Collaboration', 'Analytics'],
        competitorAnalysis: 'Moderate competition in productivity space',
        marketSize: 'Large and growing market'
      });
      setIsAnalyzing(false);
      setAnalysisComplete(true);
    }, 3000);
  };

  const examples = [
    {
      title: 'SaaS Platform',
      description: 'A project management tool that helps remote teams collaborate effectively with real-time updates, task tracking, and integrated communication features.'
    },
    {
      title: 'Mobile App',
      description: 'A fitness tracking app that uses AI to create personalized workout plans and nutrition recommendations based on user goals and preferences.'
    },
    {
      title: 'E-commerce Store',
      description: 'An online marketplace for sustainable fashion brands, connecting eco-conscious consumers with ethical clothing manufacturers.'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Describe Your Product
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Provide a detailed description of your product or service to generate accurate audience insights and personas.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="description" className="block text-lg font-semibold text-gray-900 mb-3">
                Product Description
              </label>
              <textarea
                id="description"
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                placeholder="Describe your product, its features, target market, and unique value proposition..."
                rows={8}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-gray-900 placeholder-gray-500"
                disabled={isAnalyzing}
              />
              <div className="text-sm text-gray-500 mt-2">
                {productDescription.length}/2000 characters
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={!productDescription.trim() || isAnalyzing}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 px-6 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
            >
              {isAnalyzing ? (
                <>
                  <SafeIcon icon={FiLoader} className="animate-spin" />
                  <span>Analyzing Product...</span>
                </>
              ) : (
                <>
                  <SafeIcon icon={FiSend} />
                  <span>Analyze Product</span>
                </>
              )}
            </motion.button>
          </form>
        </div>

        {/* Analysis Results */}
        {analysisComplete && insights && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-8"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <SafeIcon icon={FiCheck} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Analysis Complete</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Product Category</h3>
                  <p className="text-gray-600">{insights.category}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Target Market</h3>
                  <p className="text-gray-600">{insights.targetMarket}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Market Size</h3>
                  <p className="text-gray-600">{insights.marketSize}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Key Features</h3>
                  <div className="flex flex-wrap gap-2">
                    {insights.keyFeatures.map((feature, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Competition Level</h3>
                  <p className="text-gray-600">{insights.competitorAnalysis}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex items-center space-x-3 text-indigo-600">
                <SafeIcon icon={FiAlertCircle} />
                <span className="font-medium">
                  Ready to generate detailed personas based on this analysis?
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Examples Section */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 text-center">
            Example Descriptions
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {examples.map((example, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 * index }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow duration-200"
                onClick={() => setProductDescription(example.description)}
              >
                <h3 className="font-semibold text-gray-900 mb-3">{example.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {example.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ProductInput;