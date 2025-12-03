import React from 'react';
import { motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiLoader, FiTarget, FiUsers, FiSearch, FiBookOpen } = FiIcons;

const ModernLoader = ({
  size = 'medium',
  text = 'Loading...',
  icon = FiLoader,
  fullScreen = false,
  variant = 'default'
}) => {
  const sizeClasses = {
    small: 'w-6 h-6',
    medium: 'w-8 h-8',
    large: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const textSizes = {
    small: 'text-sm',
    medium: 'text-base',
    large: 'text-lg',
    xl: 'text-xl'
  };

  const Icon = icon;

  const spinnerVariants = {
    default: (
      <div className={`${sizeClasses[size]} relative`}>
        <div className={`absolute inset-0 ${sizeClasses[size]} rounded-full border-2 border-primary-200`}></div>
        <div className={`absolute inset-0 ${sizeClasses[size]} rounded-full border-2 border-transparent border-t-primary-600 animate-spin`}></div>
      </div>
    ),
    pulse: (
      <div className={`${sizeClasses[size]} bg-primary-600 rounded-full animate-pulse`}></div>
    ),
    dots: (
      <div className="flex space-x-2">
        <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce"></div>
        <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
        <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
      </div>
    ),
    morph: (
      <div className={`${sizeClasses[size]}`}>
        <SafeIcon icon={Icon} className="w-full h-full text-primary-600 animate-pulse" />
      </div>
    )
  };

  const container = fullScreen ? (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="flex flex-col items-center space-y-6 p-8">
        {spinnerVariants[variant]}
        {text && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`${textSizes[size]} text-gray-700 font-medium text-center`}
          >
            {text}
          </motion.p>
        )}
      </div>
    </div>
  ) : (
    <div className="flex items-center space-x-3">
      {spinnerVariants[variant]}
      {text && (
        <span className={`${textSizes[size]} text-gray-700 font-medium`}>
          {text}
        </span>
      )}
    </div>
  );

  return container;
};

// Specialized loading components
export const AnalyzingLoader = () => (
  <div className="flex flex-col items-center space-y-6 p-8">
    <motion.div
      className="relative"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="w-16 h-16 relative">
        {/* Outer ring */}
        <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-gray-200"></div>
        {/* Animated ring */}
        <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-primary-600 border-r-secondary-500 animate-spin"></div>
        {/* Center icon */}
        <div className="absolute inset-2 flex items-center justify-center bg-white rounded-full">
          <SafeIcon icon={FiTarget} className="text-primary-600 text-xl animate-pulse" />
        </div>
      </div>
      {/* Orbiting dots */}
      <div className="absolute inset-0 flex items-center justify-center">
        {[0, 120, 240].map((rotation, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full"
            animate={{
              rotate: [0, 360],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
              delay: i * 0.2,
            }}
            style={{
              transform: `rotate(${rotation}deg) translateX(24px)`,
            }}
          />
        ))}
      </div>
    </motion.div>

    <div className="text-center space-y-2">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-lg font-semibold text-gray-900"
      >
        Analyzing Your Product...
      </motion.p>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-sm text-gray-600 max-w-xs"
      >
        Our AI is working to generate detailed insights and personas for your product
      </motion.p>
    </div>

    {/* Progress steps */}
    <div className="flex items-center space-x-4 text-sm text-gray-500">
      <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span>Analyzing features</span>
      </div>
      <div className="w-px h-4 bg-gray-300"></div>
      <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
        <span>Identifying audience</span>
      </div>
      <div className="w-px h-4 bg-gray-300"></div>
      <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
        <span>Generating insights</span>
      </div>
    </div>
  </div>
);

export const ContentAnalysisLoader = () => (
  <div className="flex flex-col items-center space-y-6 p-8">
    <motion.div
      className="relative"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Multi-layered spinner */}
      <div className="w-12 h-12 relative">
        <div className="absolute inset-0 w-12 h-12 rounded-full border-2 border-gray-200"></div>
        <div className="absolute inset-0 w-12 h-12 rounded-full border-2 border-transparent border-t-primary-500 animate-spin"></div>
        <div className="absolute inset-2 w-8 h-8 rounded-full border-2 border-transparent border-b-secondary-500 animate-spin" style={{ animationDirection: 'reverse' }}></div>
        <div className="absolute inset-4 w-4 h-4 rounded-full bg-primary-600"></div>
      </div>
    </motion.div>

    <div className="text-center space-y-2">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-lg font-semibold text-gray-900"
      >
        Analyzing Community Content...
      </motion.p>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-sm text-gray-600 max-w-xs"
      >
        Scanning for user needs, sentiments, and engagement patterns
      </motion.p>
    </div>
  </div>
);

export const PersonaGenerationLoader = () => (
  <div className="flex flex-col items-center space-y-6 p-8">
    <motion.div
      className="relative"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Persona-themed loader */}
      <div className="w-14 h-14 relative">
        {/* Person silhouette animation */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <SafeIcon icon={FiUsers} className="text-primary-600 text-2xl" />
        </motion.div>
        {/* Ring animation */}
        <div className="absolute inset-0 w-14 h-14 rounded-full border-2 border-transparent border-t-primary-600 border-r-secondary-500 animate-spin"></div>
      </div>
    </motion.div>

    <div className="text-center space-y-2">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-lg font-semibold text-gray-900"
      >
        Creating AI Personas...
      </motion.p>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-sm text-gray-600 max-w-xs"
      >
        Generating detailed user profiles based on your product analysis
      </motion.p>
    </div>

    {/* Animated person icons */}
    <div className="flex space-x-2">
      {[FiUsers, FiTarget, FiSearch].map((Icon, i) => (
        <motion.div
          key={i}
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            delay: 0.4 + i * 0.1,
            type: "spring",
            stiffness: 200
          }}
        >
          <div className="w-8 h-8 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-lg flex items-center justify-center">
            <SafeIcon icon={Icon} className="text-primary-600 text-sm" />
          </div>
        </motion.div>
      ))}
    </div>
  </div>
);

// Skeleton loader for content
export const SkeletonLoader = ({ lines = 3, className = '' }) => (
  <div className={`space-y-3 ${className}`}>
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className="space-y-2">
        <div
          className="loading-skeleton rounded-lg"
          style={{
            width: i === 0 ? '60%' : i === lines - 1 ? '40%' : '80%',
            height: i === 0 ? '1.5rem' : '1rem'
          }}
        ></div>
      </div>
    ))}
  </div>
);

// Card skeleton loader
export const CardSkeletonLoader = () => (
  <div className="card p-6 space-y-4">
    <div className="flex items-center space-x-4">
      <div className="w-12 h-12 loading-skeleton rounded-xl"></div>
      <div className="flex-1 space-y-2">
        <div className="w-3/4 h-4 loading-skeleton rounded-lg"></div>
        <div className="w-1/2 h-3 loading-skeleton rounded-lg"></div>
      </div>
    </div>
    <div className="space-y-2">
      <div className="w-full h-3 loading-skeleton rounded-lg"></div>
      <div className="w-5/6 h-3 loading-skeleton rounded-lg"></div>
      <div className="w-4/6 h-3 loading-skeleton rounded-lg"></div>
    </div>
    <div className="flex space-x-2">
      <div className="w-20 h-6 loading-skeleton rounded-full"></div>
      <div className="w-16 h-6 loading-skeleton rounded-full"></div>
    </div>
  </div>
);

export default ModernLoader;