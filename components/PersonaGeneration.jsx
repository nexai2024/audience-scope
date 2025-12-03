'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiUsers, FiUser, FiHeart, FiTarget, FiDollarSign, FiMapPin, FiCalendar, FiBriefcase, FiLoader, FiPlus, FiCheckCircle } = FiIcons;

const PersonaGeneration = () => {
  const [personas, setPersonas] = useState([]);
  const [selectedPersona, setSelectedPersona] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  // Queries
  const user = useQuery(api.myFunctions.getCurrentUser);
  const userProjects = useQuery(api.myFunctions.getUserProjects);

  // Mutations
  const generatePersonas = useMutation(api.aiFunctions.generatePersonas);

  // Filter projects that have completed analysis
  const analyzedProjects = userProjects?.filter(project =>
    project.status === 'analyzed' && project.analysis
  ) || [];

  // Load personas when project is selected
  useEffect(() => {
    if (selectedProject) {
      loadProjectPersonas();
    }
  }, [selectedProject]);

  const loadProjectPersonas = async () => {
    // This would be a query to get personas for the selected project
    // For now, we'll use the existing query pattern
    try {
      // const projectPersonas = await getProjectPersonas(selectedProject._id);
      // setPersonas(projectPersonas);
      // if (projectPersonas.length > 0) {
      //   setSelectedPersona(projectPersonas[0]);
      // }
      setPersonas([]); // Clear personas when switching projects
      setSelectedPersona(null);
    } catch (error) {
      console.error('Failed to load personas:', error);
      setError('Failed to load personas for this project');
    }
  };

  const handleGeneratePersonas = async () => {
    if (!selectedProject) {
      setError('Please select a project first');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const result = await generatePersonas({
        projectId: selectedProject._id,
        count: 3,
      });

      if (result.success) {
        // Reload personas for the project
        await loadProjectPersonas();

        // For now, we'll use the generated personas directly since we don't have the full query setup
        const formattedPersonas = result.personas.map((persona, index) => ({
          ...persona,
          _id: result.personaIds[index],
          avatar: `https://images.unsplash.com/photo-${[1494790108755, 1472099645785, 1438761681033][index]}?w=150&h=150&fit=crop&crop=face`,
        }));

        setPersonas(formattedPersonas);
        if (formattedPersonas.length > 0) {
          setSelectedPersona(formattedPersonas[0]);
        }
      } else {
        throw new Error('Persona generation failed');
      }
    } catch (error) {
      console.error('Persona generation failed:', error);
      setError(error instanceof Error ? error.message : 'Failed to generate personas');
    } finally {
      setIsGenerating(false);
    }
  };

  // Authentication check
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <SafeIcon icon={FiAlertCircle} className="text-yellow-600 text-2xl mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-yellow-800 mb-2">Authentication Required</h2>
          <p className="text-yellow-700">Please sign in to generate personas for your projects.</p>
        </div>
      </div>
    );
  }

  if (isGenerating) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full mx-auto mb-6"
          />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Generating User Personas</h2>
          <p className="text-gray-600">Using AI to create detailed audience profiles based on your product analysis...</p>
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
            AI-Powered Persona Generation
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Select a project with completed product analysis to generate detailed user personas using AI.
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
        {!selectedProject && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <SafeIcon icon={FiBriefcase} className="mr-3 text-indigo-600" />
              Select Project
            </h2>

            {analyzedProjects.length === 0 ? (
              <div className="text-center py-12">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                  <SafeIcon icon={FiAlertCircle} className="text-yellow-600 text-2xl mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-yellow-800 mb-2">No Analyzed Projects Found</h3>
                  <p className="text-yellow-700 mb-4">
                    You need to complete a product analysis first before generating personas.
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
              <div className="grid md:grid-cols-2 gap-4">
                {analyzedProjects.map((project) => (
                  <motion.div
                    key={project._id}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setSelectedProject(project)}
                    className="p-6 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-indigo-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-gray-900 text-lg">{project.name}</h3>
                      {project.status === 'analyzed' && (
                        <SafeIcon icon={FiCheckCircle} className="text-green-600" />
                      )}
                    </div>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{project.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500 capitalize">{project.status}</span>
                      {project.category && (
                        <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs">
                          {project.category}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Selected Project Header */}
        {selectedProject && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Project: {selectedProject.name}</h2>
                <p className="text-gray-600">{selectedProject.description}</p>
              </div>
              <div className="flex items-center space-x-3">
                {personas.length === 0 && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleGeneratePersonas}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors flex items-center"
                  >
                    <SafeIcon icon={FiPlus} className="mr-2" />
                    Generate Personas
                  </motion.button>
                )}
                <button
                  onClick={() => {
                    setSelectedProject(null);
                    setPersonas([]);
                    setSelectedPersona(null);
                  }}
                  className="text-gray-500 hover:text-gray-700 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Change Project
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Personas Display */}
        {personas.length > 0 && (
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Persona List */}
            <div className="lg:col-span-1">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <SafeIcon icon={FiUsers} className="mr-2" />
                Generated Personas ({personas.length})
              </h2>
              <div className="space-y-3">
                {personas.map((persona) => (
                  <motion.div
                    key={persona._id}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setSelectedPersona(persona)}
                    className={`p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                      selectedPersona?._id === persona._id
                        ? 'bg-indigo-100 border-2 border-indigo-300'
                        : 'bg-white border-2 border-gray-200 hover:border-indigo-200'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={persona.avatar || 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'}
                        alt={persona.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <h3 className="font-semibold text-gray-900">{persona.name}</h3>
                        <p className="text-sm text-gray-600">{persona.demographics?.occupation}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

          {/* Detailed Persona View */}
            <div className="lg:col-span-3">
              {selectedPersona && (
                <motion.div
                  key={selectedPersona._id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4 }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
                >
                  {/* Header */}
                  <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white">
                    <div className="flex items-center space-x-6">
                      <img
                        src={selectedPersona.avatar || 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'}
                        alt={selectedPersona.name}
                        className="w-20 h-20 rounded-full object-cover border-4 border-white/20"
                      />
                      <div>
                        <h2 className="text-3xl font-bold">{selectedPersona.name}</h2>
                        <p className="text-xl opacity-90">{selectedPersona.demographics?.occupation}</p>
                        <div className="flex items-center space-x-4 mt-2 text-sm opacity-80">
                          <span className="flex items-center">
                            <SafeIcon icon={FiCalendar} className="mr-1" />
                            {selectedPersona.demographics?.age} years old
                          </span>
                          <span className="flex items-center">
                            <SafeIcon icon={FiMapPin} className="mr-1" />
                            {selectedPersona.demographics?.location}
                          </span>
                          <span className="flex items-center">
                            <SafeIcon icon={FiDollarSign} className="mr-1" />
                            {selectedPersona.demographics?.income}
                          </span>
                        </div>
                        {selectedPersona.relevanceScore && (
                          <div className="mt-2">
                            <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                              Relevance: {Math.round(selectedPersona.relevanceScore * 100)}%
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-8">
                    <div className="grid md:grid-cols-2 gap-8">
                      {/* Demographics */}
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                          <SafeIcon icon={FiUser} className="mr-2 text-indigo-600" />
                          Demographics
                        </h3>
                        <div className="space-y-3">
                          <div>
                            <span className="font-medium text-gray-700">Age:</span>
                            <p className="text-gray-600">{selectedPersona.demographics?.age}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Gender:</span>
                            <p className="text-gray-600">{selectedPersona.demographics?.gender}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Location:</span>
                            <p className="text-gray-600">{selectedPersona.demographics?.location}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Income:</span>
                            <p className="text-gray-600">{selectedPersona.demographics?.income}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Education:</span>
                            <p className="text-gray-600">{selectedPersona.demographics?.education}</p>
                          </div>
                        </div>
                      </div>

                      {/* Interests */}
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                          <SafeIcon icon={FiHeart} className="mr-2 text-red-500" />
                          Interests
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedPersona.interests?.map((interest, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                            >
                              {interest}
                            </span>
                          )) || <span className="text-gray-500">No interests specified</span>}
                        </div>
                      </div>

                      {/* Pain Points */}
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                          <SafeIcon icon={FiTarget} className="mr-2 text-orange-500" />
                          Pain Points
                        </h3>
                        <ul className="space-y-2">
                          {selectedPersona.painPoints?.map((point, index) => (
                            <li key={index} className="flex items-start">
                              <span className="w-2 h-2 bg-orange-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                              <span className="text-gray-600">{point}</span>
                            </li>
                          )) || <li className="text-gray-500">No pain points specified</li>}
                        </ul>
                      </div>

                      {/* Goals */}
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                          <SafeIcon icon={FiTarget} className="mr-2 text-green-500" />
                          Goals
                        </h3>
                        <ul className="space-y-2">
                          {selectedPersona.goals?.map((goal, index) => (
                            <li key={index} className="flex items-start">
                              <span className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                              <span className="text-gray-600">{goal}</span>
                            </li>
                          )) || <li className="text-gray-500">No goals specified</li>}
                        </ul>
                      </div>
                    </div>

                    {/* Psychographics */}
                    {selectedPersona.psychographics && (
                      <div className="mt-8">
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                          <SafeIcon icon={FiUser} className="mr-2 text-purple-500" />
                          Psychographics
                        </h3>
                        <div className="grid md:grid-cols-3 gap-6">
                          {selectedPersona.psychographics.values && (
                            <div>
                              <h4 className="font-medium text-gray-700 mb-2">Values</h4>
                              <div className="flex flex-wrap gap-1">
                                {selectedPersona.psychographics.values.map((value, index) => (
                                  <span key={index} className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">
                                    {value}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          {selectedPersona.psychographics.lifestyle && (
                            <div>
                              <h4 className="font-medium text-gray-700 mb-2">Lifestyle</h4>
                              <p className="text-gray-600">{selectedPersona.psychographics.lifestyle}</p>
                            </div>
                          )}
                          {selectedPersona.psychographics.personalityTraits && (
                            <div>
                              <h4 className="font-medium text-gray-700 mb-2">Personality</h4>
                              <div className="flex flex-wrap gap-1">
                                {selectedPersona.psychographics.personalityTraits.map((trait, index) => (
                                  <span key={index} className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                                    {trait}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Behaviors */}
                    {selectedPersona.behaviors && selectedPersona.behaviors.length > 0 && (
                      <div className="mt-8">
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                          <SafeIcon icon={FiBriefcase} className="mr-2 text-purple-500" />
                          Behaviors & Preferences
                        </h3>
                        <div className="grid md:grid-cols-2 gap-4">
                          {selectedPersona.behaviors.map((behavior, index) => (
                            <div key={index} className="flex items-start p-4 bg-gray-50 rounded-lg">
                              <span className="w-2 h-2 bg-purple-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                              <span className="text-gray-600">{behavior}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* AI Generation Notice */}
                    <div className="mt-8 pt-6 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <SafeIcon icon={FiCheckCircle} className="text-green-600" />
                          <span>AI-Generated Persona based on product analysis</span>
                        </div>
                        {selectedPersona.aiGenerated && (
                          <button className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">
                            Refine Persona
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default PersonaGeneration;