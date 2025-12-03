'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../convex/_generated/api';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import { validateProject, validateProductDescription } from '../utils/validation';
import { retryAICall } from '../utils/retry';
import { useErrorHandler } from './ErrorBoundary';

const { FiSend, FiLoader, FiCheck, FiAlertCircle, FiEdit } = FiIcons;

const ProductInput = () => {
  const [projectName, setProjectName] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [insights, setInsights] = useState(null);
  const [currentProject, setCurrentProject] = useState(null);
  const [error, setError] = useState('');
  const [validationWarnings, setValidationWarnings] = useState([]);
  const { captureError, resetError } = useErrorHandler();

  // Get current user
  const user = useQuery(api.myFunctions.getCurrentUser);

  // Mutations
  const createProject = useMutation(api.myFunctions.createProject);
  const analyzeProduct = useMutation(api.aiFunctions.analyzeProduct);

  // Load user's projects to see if there's an existing project to edit
  const userProjects = useQuery(api.myFunctions.getUserProjects);

  const validateForm = () => {
    const projectValidation = validateProject({
      name: projectName,
      description: productDescription,
    });

    const descriptionValidation = validateProductDescription(productDescription);

    const allErrors = [...projectValidation.errors, ...descriptionValidation.errors];
    const allWarnings = [...(projectValidation.warnings || []), ...(descriptionValidation.warnings || [])];

    if (allErrors.length > 0) {
      setError(allErrors.join(' '));
      return false;
    }

    if (allWarnings.length > 0) {
      setValidationWarnings(allWarnings);
    } else {
      setValidationWarnings([]);
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    resetError();

    if (!validateForm()) {
      return;
    }

    setError('');
    setValidationWarnings([]);
    setIsAnalyzing(true);
    setAnalysisComplete(false);

    try {
      // Create project first with retry for database operations
      const projectCreation = retryAICall(async () => {
        return await createProject({
          name: projectName.trim(),
          description: productDescription.trim(),
        });
      }, {
        maxAttempts: 3,
        baseDelay: 1000,
      });

      const projectId = await projectCreation;

      // Perform AI analysis with retry for AI service
      const aiAnalysis = retryAICall(async () => {
        return await analyzeProduct({
          projectId,
          description: productDescription.trim(),
        });
      }, {
        maxAttempts: 2,
        baseDelay: 5000,
      });

      const analysisResult = await aiAnalysis;

      if (analysisResult.success) {
        setInsights(analysisResult.analysis);
        setCurrentProject({ _id: projectId, name: projectName.trim() });
        setAnalysisComplete(true);
      } else {
        throw new Error(analysisResult.error || 'AI analysis failed to complete');
      }
    } catch (error) {
      console.error('Product analysis failed:', error);
      captureError(error instanceof Error ? error : new Error('Product analysis failed'));

      // Provide user-friendly error messages
      if (error.message.includes('rate limit')) {
        setError('AI service is currently experiencing high demand. Please try again in a few minutes.');
      } else if (error.message.includes('timeout')) {
        setError('Analysis is taking longer than expected. Please try again.');
      } else if (error.message.includes('network')) {
        setError('Network connection issue. Please check your internet connection and try again.');
      } else {
        setError(error instanceof Error ? error.message : 'Failed to analyze product. Please try again.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const examples = [
    {
      title: 'SaaS Platform',
      name: 'Remote Team Collaboration Tool',
      description: 'A project management tool that helps remote teams collaborate effectively with real-time updates, task tracking, and integrated communication features.'
    },
    {
      title: 'Mobile App',
      name: 'AI Fitness Coach',
      description: 'A fitness tracking app that uses AI to create personalized workout plans and nutrition recommendations based on user goals and preferences.'
    },
    {
      title: 'E-commerce Store',
      name: 'Sustainable Fashion Marketplace',
      description: 'An online marketplace for sustainable fashion brands, connecting eco-conscious consumers with ethical clothing manufacturers.'
    }
  ];

  // Authentication check
if (!user) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <SafeIcon icon={FiAlertCircle} className="text-yellow-600 text-2xl mx-auto mb-4" />
        <h2 className="text-lg font-semibold text-yellow-800 mb-2">Authentication Required</h2>
        <p className="text-yellow-700">Please sign in to analyze your product and generate audience insights.</p>
      </div>
    </div>
  );
}

return (
    <div className="container py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-4xl mx-auto"
      >
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-3xl shadow-lg shadow-colored mb-6 animate-float">
              <SafeIcon icon={FiTarget} className="text-white text-2xl" />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold gradient-text mb-6 leading-tight">
            Describe Your Product
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Create a new project and provide a detailed description to generate accurate audience insights and AI-powered personas that drive growth.
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-6 card card-interactive border-l-4 border-l-error-500"
            role="alert"
            aria-live="polite"
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <SafeIcon icon={FiAlertCircle} className="text-error-600 text-xl" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-error-800 mb-1">Error</h3>
                <p className="text-error-700">{error}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Validation Warnings */}
        {validationWarnings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-6 card card-interactive border-l-4 border-l-warning-500"
            role="alert"
            aria-live="polite"
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <SafeIcon icon={FiAlertCircle} className="text-warning-600 text-xl" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-warning-800 mb-2">Suggestions for Better Results</h3>
                <ul className="text-warning-700 space-y-1">
                  {validationWarnings.map((warning, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <span className="text-warning-500 mt-1">•</span>
                      <span>{warning}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}

        {/* Main Form Card */}
        <motion.div
          className="card card-elevated mb-8 p-8 md:p-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Project Name Field */}
            <div className="space-y-3">
              <label
                htmlFor="projectName"
                className="flex items-center space-x-2 text-lg font-semibold text-gray-900"
              >
                <SafeIcon icon={FiEdit} className="text-primary-500" />
                <span>Project Name</span>
                <span className="text-error-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="projectName"
                  type="text"
                  value={projectName}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= 100) {
                      setProjectName(value);
                    }
                  }}
                  placeholder="Enter a memorable name for this project..."
                  className="input w-full text-lg"
                  disabled={isAnalyzing}
                  maxLength={100}
                  required
                  aria-describedby="projectName-help"
                  autoComplete="off"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div className="text-sm text-gray-500 bg-white px-2 py-1 rounded-md border border-gray-200">
                    {projectName.length}/100
                  </div>
                </div>
              </div>
              <p id="projectName-help" className="text-sm text-gray-500">
                Choose a descriptive name that helps you identify this project later.
              </p>
            </div>

            {/* Product Description Field */}
            <div className="space-y-3">
              <label
                htmlFor="description"
                className="flex items-center space-x-2 text-lg font-semibold text-gray-900"
              >
                <SafeIcon icon={FiTarget} className="text-primary-500" />
                <span>Product Description</span>
                <span className="text-error-500">*</span>
              </label>
              <div className="relative">
                <textarea
                  id="description"
                  value={productDescription}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= 2000) {
                      setProductDescription(value);
                      // Clear warnings when user improves description
                      if (value.length > 50 && validationWarnings.length > 0) {
                        setValidationWarnings([]);
                      }
                    }
                  }}
                  placeholder="Describe your product in detail. Include key features, target audience, unique value proposition, and what problem it solves..."
                  rows={8}
                  className="input w-full text-lg resize-none min-h-[200px]"
                  disabled={isAnalyzing}
                  maxLength={2000}
                  required
                  aria-describedby="description-help description-counter"
                  autoComplete="off"
                />
                <div className="absolute bottom-3 right-3 bg-white px-2 py-1 rounded-md border border-gray-200">
                  <span id="description-counter" className={`text-sm ${
                    productDescription.length < 20 && productDescription.length > 0
                      ? 'text-warning-600 font-medium'
                      : 'text-gray-500'
                  }`}>
                    {productDescription.length}/2000
                  </span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <p id="description-help" className="text-sm text-gray-500">
                  Detailed descriptions help generate more accurate personas and insights.
                </p>
                {productDescription.length > 0 && productDescription.length < 20 && (
                  <div className="badge badge-warning animate-pulse">
                    <SafeIcon icon={FiAlertCircle} />
                    Minimum 20 characters recommended
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <motion.div className="pt-4">
              <button
                type="submit"
                disabled={!productDescription.trim() || !projectName.trim() || isAnalyzing}
                className="btn btn-primary btn-xl w-full group"
                aria-label={isAnalyzing ? "Analyzing product..." : "Analyze product and generate insights"}
              >
                {isAnalyzing ? (
                  <>
                    <div className="loading-spinner" />
                    <span>Analyzing Product with AI...</span>
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  </>
                ) : (
                  <>
                    <SafeIcon icon={FiSend} className="group-hover:translate-x-1 transition-transform" />
                    <span>Analyze Product & Generate Insights</span>
                    <SafeIcon icon={FiTarget} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </>
                )}
              </button>

              {!isAnalyzing && (!productDescription.trim() || !projectName.trim()) && (
                <p className="text-center text-sm text-gray-500 mt-3">
                  Please fill in both fields to continue
                </p>
              )}
            </motion.div>
          </form>
        </motion.div>

        {/* Analysis Results */}
        {analysisComplete && insights && currentProject && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <SafeIcon icon={FiCheck} className="text-green-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Analysis Complete</h2>
                  <p className="text-sm text-gray-600">Project: {currentProject.name}</p>
                </div>
              </div>
              <SafeIcon icon={FiEdit} className="text-gray-400 cursor-pointer hover:text-gray-600" />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Product Category</h3>
                  <p className="text-gray-600">{insights.category || 'Not specified'}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Target Market</h3>
                  <p className="text-gray-600">{insights.targetMarket || 'Not specified'}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Market Size</h3>
                  <p className="text-gray-600">{insights.estimatedMarketSize || 'Not specified'}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Competition Level</h3>
                  <p className="text-gray-600 capitalize">{insights.competitionLevel || 'Not specified'}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Key Features</h3>
                  <div className="flex flex-wrap gap-2">
                    {insights.keyFeatures?.map((feature, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm"
                      >
                        {feature}
                      </span>
                    )) || <span className="text-gray-500">No features identified</span>}
                  </div>
                </div>
                {insights.competitiveAdvantages && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Competitive Advantages</h3>
                    <div className="flex flex-wrap gap-2">
                      {insights.competitiveAdvantages.map((advantage, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
                        >
                          {advantage}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {insights.summary && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Summary</h3>
                <p className="text-gray-700">{insights.summary}</p>
              </div>
            )}

            {insights.recommendedApproach && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold text-blue-900 mb-2">Recommended Approach</h3>
                <p className="text-blue-800">{insights.recommendedApproach}</p>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 text-indigo-600">
                  <SafeIcon icon={FiAlertCircle} />
                  <span className="font-medium">
                    Ready to generate detailed personas based on this analysis?
                  </span>
                </div>
                <a
                  href="/personas"
                  className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Generate Personas
                </a>
              </div>
            </div>
          </motion.div>
        )}

        {/* Examples Section */}
        <motion.div
          className="space-y-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Need inspiration?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Click on any example below to see how detailed product descriptions can lead to better AI-generated insights
            </p>
          </div>

          <div className="grid md:grid-cols-1 lg:grid-cols-3 gap-6">
            {examples.map((example, index) => (
              <motion.button
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 * index }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setProjectName(example.name);
                  setProductDescription(example.description);
                  // Scroll to form
                  document.getElementById('projectName')?.focus();
                  document.getElementById('projectName')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className="card card-interactive card-hover p-6 text-left group"
                aria-label={`Use example: ${example.title}`}
              >
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <SafeIcon icon={FiTarget} className="text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <span className="badge badge-primary text-xs">
                      {example.title}
                    </span>
                  </div>
                  <SafeIcon icon={FiSend} className="text-gray-400 group-hover:text-primary-600 transition-colors" />
                </div>

                <h3 className="font-bold text-gray-900 mb-3 text-lg group-hover:text-primary-700 transition-colors">
                  {example.name}
                </h3>

                <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3">
                  {example.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <span className="text-xs text-gray-500">
                    Click to use this example
                  </span>
                  <div className="flex space-x-1">
                    <div className="w-1 h-1 bg-primary-400 rounded-full animate-pulse"></div>
                    <div className="w-1 h-1 bg-primary-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-1 h-1 bg-primary-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>

          <div className="text-center">
            <div className="inline-flex items-center space-x-3 p-4 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-2xl border border-primary-200">
              <SafeIcon icon={FiAlertCircle} className="text-primary-600 text-xl" />
              <div className="text-left">
                <p className="font-medium text-primary-900">
                  Pro tip: The more detailed your description, the better the AI insights
                </p>
                <p className="text-sm text-primary-700">
                  Include target audience, key features, and unique value proposition
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ProductInput;