'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiUsers, FiUser, FiHeart, FiTarget, FiDollarSign, FiMapPin, FiCalendar, FiBriefcase } = FiIcons;

const PersonaGeneration = () => {
  const [personas, setPersonas] = useState([]);
  const [selectedPersona, setSelectedPersona] = useState(null);
  const [isGenerating, setIsGenerating] = useState(true);

  useEffect(() => {
    // Simulate persona generation
    setTimeout(() => {
      const generatedPersonas = [
        {
          id: 1,
          name: 'Sarah Chen',
          age: 28,
          occupation: 'Marketing Manager',
          location: 'San Francisco, CA',
          income: '$75,000 - $95,000',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
          demographics: {
            education: 'Bachelor\'s Degree in Marketing',
            familyStatus: 'Single',
            techSavvy: 'High'
          },
          interests: [
            'Digital Marketing',
            'Productivity Tools',
            'Professional Development',
            'Fitness',
            'Travel'
          ],
          painPoints: [
            'Struggles with team coordination across time zones',
            'Difficulty tracking project progress',
            'Too many tools causing workflow fragmentation',
            'Limited budget for premium software'
          ],
          goals: [
            'Streamline team collaboration',
            'Improve project visibility',
            'Advance career to senior management',
            'Maintain work-life balance'
          ],
          behaviors: [
            'Checks productivity apps 3-4 times daily',
            'Active on LinkedIn and Twitter',
            'Reads industry blogs during commute',
            'Prefers mobile-first solutions'
          ]
        },
        {
          id: 2,
          name: 'Mike Rodriguez',
          age: 35,
          occupation: 'Small Business Owner',
          location: 'Austin, TX',
          income: '$50,000 - $80,000',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
          demographics: {
            education: 'Associate Degree',
            familyStatus: 'Married with 2 children',
            techSavvy: 'Medium'
          },
          interests: [
            'Small Business Growth',
            'Cost-effective Solutions',
            'Family Time',
            'Local Community',
            'Sports'
          ],
          painPoints: [
            'Limited technical expertise',
            'Budget constraints for business tools',
            'Time management challenges',
            'Need for simple, intuitive solutions'
          ],
          goals: [
            'Grow business efficiently',
            'Reduce operational costs',
            'Spend more time with family',
            'Improve customer satisfaction'
          ],
          behaviors: [
            'Researches solutions thoroughly before purchasing',
            'Values customer reviews and recommendations',
            'Prefers phone support over chat',
            'Uses mobile devices for business management'
          ]
        },
        {
          id: 3,
          name: 'Emily Thompson',
          age: 24,
          occupation: 'Freelance Designer',
          location: 'Remote (NYC-based)',
          income: '$40,000 - $60,000',
          avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
          demographics: {
            education: 'Bachelor\'s Degree in Design',
            familyStatus: 'Single',
            techSavvy: 'Very High'
          },
          interests: [
            'Creative Design',
            'Remote Work Tools',
            'Side Projects',
            'Art & Culture',
            'Sustainable Living'
          ],
          painPoints: [
            'Inconsistent income streams',
            'Client communication challenges',
            'Project scope creep',
            'Lack of team collaboration tools'
          ],
          goals: [
            'Build stable client base',
            'Improve project management skills',
            'Create passive income streams',
            'Maintain creative freedom'
          ],
          behaviors: [
            'Early adopter of new design tools',
            'Active in design communities online',
            'Works irregular hours',
            'Values aesthetic and user experience'
          ]
        }
      ];
      setPersonas(generatedPersonas);
      setSelectedPersona(generatedPersonas[0]);
      setIsGenerating(false);
    }, 2000);
  }, []);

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
          <p className="text-gray-600">Analyzing your product to create detailed audience profiles...</p>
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
            Generated User Personas
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Based on your product analysis, we've created detailed personas representing your target audience segments.
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Persona List */}
          <div className="lg:col-span-1">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <SafeIcon icon={FiUsers} className="mr-2" />
              All Personas ({personas.length})
            </h2>
            <div className="space-y-3">
              {personas.map((persona) => (
                <motion.div
                  key={persona.id}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setSelectedPersona(persona)}
                  className={`p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                    selectedPersona?.id === persona.id
                      ? 'bg-indigo-100 border-2 border-indigo-300'
                      : 'bg-white border-2 border-gray-200 hover:border-indigo-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={persona.avatar}
                      alt={persona.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <h3 className="font-semibold text-gray-900">{persona.name}</h3>
                      <p className="text-sm text-gray-600">{persona.occupation}</p>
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
                key={selectedPersona.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
              >
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white">
                  <div className="flex items-center space-x-6">
                    <img
                      src={selectedPersona.avatar}
                      alt={selectedPersona.name}
                      className="w-20 h-20 rounded-full object-cover border-4 border-white/20"
                    />
                    <div>
                      <h2 className="text-3xl font-bold">{selectedPersona.name}</h2>
                      <p className="text-xl opacity-90">{selectedPersona.occupation}</p>
                      <div className="flex items-center space-x-4 mt-2 text-sm opacity-80">
                        <span className="flex items-center">
                          <SafeIcon icon={FiCalendar} className="mr-1" />
                          {selectedPersona.age} years old
                        </span>
                        <span className="flex items-center">
                          <SafeIcon icon={FiMapPin} className="mr-1" />
                          {selectedPersona.location}
                        </span>
                        <span className="flex items-center">
                          <SafeIcon icon={FiDollarSign} className="mr-1" />
                          {selectedPersona.income}
                        </span>
                      </div>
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
                          <span className="font-medium text-gray-700">Education:</span>
                          <p className="text-gray-600">{selectedPersona.demographics.education}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Family Status:</span>
                          <p className="text-gray-600">{selectedPersona.demographics.familyStatus}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Tech Savviness:</span>
                          <p className="text-gray-600">{selectedPersona.demographics.techSavvy}</p>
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
                        {selectedPersona.interests.map((interest, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Pain Points */}
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                        <SafeIcon icon={FiTarget} className="mr-2 text-orange-500" />
                        Pain Points
                      </h3>
                      <ul className="space-y-2">
                        {selectedPersona.painPoints.map((point, index) => (
                          <li key={index} className="flex items-start">
                            <span className="w-2 h-2 bg-orange-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                            <span className="text-gray-600">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Goals */}
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                        <SafeIcon icon={FiTarget} className="mr-2 text-green-500" />
                        Goals
                      </h3>
                      <ul className="space-y-2">
                        {selectedPersona.goals.map((goal, index) => (
                          <li key={index} className="flex items-start">
                            <span className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                            <span className="text-gray-600">{goal}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Behaviors */}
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
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PersonaGeneration;