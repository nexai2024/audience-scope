import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiTarget, FiUsers, FiSearch, FiBookOpen, FiMenu, FiX, FiHome, FiTrendingUp, FiSettings } = FiIcons;

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  // Handle scroll effects
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Simplified navigation with emphasis on key features
  const primaryNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: FiHome, priority: 'high' },
    { path: '/project-input', label: 'New Project', icon: FiTarget, priority: 'high' },
    { path: '/projects', label: 'Projects', icon: FiBookOpen, priority: 'high' },
  ];

  const secondaryNavItems = [
    { path: '/personas', label: 'Personas', icon: FiUsers, priority: 'medium' },
    { path: '/communities', label: 'Communities', icon: FiSearch, priority: 'medium' },
    { path: '/content', label: 'Content', icon: FiBookOpen, priority: 'medium' },
    { path: '/analytics', label: 'Analytics', icon: FiTrendingUp, priority: 'low' },
  ];

  const isActivePath = (path) => {
    if (path === '/dashboard' && pathname === '/') return true;
    return pathname === path;
  };

  const NavItem = ({ item, isMobile = false }) => {
    const isActive = isActivePath(item.path);
    const baseClasses = isMobile
      ? "w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium"
      : "flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-200 font-medium text-sm";

    const activeClasses = "bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-lg shadow-colored";
    const inactiveClasses = "text-gray-600 hover:text-primary-600 hover:bg-gray-50";

    return (
      <Link
        href={item.path}
        className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
        onClick={() => isMobile && setIsOpen(false)}
        aria-label={`Navigate to ${item.label}`}
        aria-current={isActive ? 'page' : undefined}
      >
        <SafeIcon icon={item.icon} className={isMobile ? 'text-lg' : 'text-base'} />
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/90 backdrop-blur-xl border-b border-gray-200/50 shadow-lg'
          : 'bg-white/70 backdrop-blur-lg border-b border-gray-100/50'
      }`}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo/Brand */}
            <div className="flex items-center">
              <Link
                href="/"
                className="group flex items-center space-x-3 transition-transform duration-200 hover:scale-105"
                aria-label="AudienceScope home"
              >
                <div className="relative w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:shadow-colored transition-all duration-200">
                  <SafeIcon icon={FiTarget} className="text-white text-lg group-hover:rotate-12 transition-transform duration-200" />
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary-400 to-secondary-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold gradient-text leading-tight">
                    AudienceScope
                  </span>
                  <span className="text-xs text-gray-500 leading-none">AI-Powered Insights</span>
                </div>
              </Link>
            </div>

            {/* Desktop Primary Navigation */}
            <div className="hidden lg:flex items-center space-x-2">
              {primaryNavItems.map((item) => (
                <NavItem key={item.path} item={item} />
              ))}
            </div>

            {/* Desktop Secondary Navigation */}
            <div className="hidden xl:flex items-center space-x-1 ml-8">
              <div className="w-px h-6 bg-gray-300 mx-2"></div>
              {secondaryNavItems.slice(0, 2).map((item) => (
                <NavItem key={item.path} item={item} />
              ))}
            </div>

            {/* Actions */}
            <div className="hidden md:flex items-center space-x-3">
              <button
                className="btn btn-ghost btn-sm"
                aria-label="Settings"
              >
                <SafeIcon icon={FiSettings} />
              </button>
              <button
                className="btn btn-primary btn-sm"
                aria-label="Create new project"
              >
                <SafeIcon icon={FiTarget} />
                New Project
              </button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="btn btn-ghost btn-sm"
                aria-label="Toggle navigation menu"
                aria-expanded={isOpen}
              >
                <SafeIcon icon={isOpen ? FiX : FiMenu} className="text-lg" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 md:hidden"
            onClick={() => setIsOpen(false)}
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>

            {/* Mobile Navigation Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className="absolute right-0 top-0 h-full w-80 bg-white shadow-2xl overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Mobile Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                    <SafeIcon icon={FiTarget} className="text-white text-sm" />
                  </div>
                  <span className="text-lg font-bold gradient-text">AudienceScope</span>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="btn btn-ghost btn-sm"
                  aria-label="Close navigation menu"
                >
                  <SafeIcon icon={FiX} />
                </button>
              </div>

              {/* Mobile Navigation Items */}
              <div className="p-6 space-y-2">
                <div className="mb-6">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-4">
                    Main Navigation
                  </h3>
                  <div className="space-y-1">
                    {primaryNavItems.map((item) => (
                      <NavItem key={item.path} item={item} isMobile={true} />
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-4">
                    Features
                  </h3>
                  <div className="space-y-1">
                    {secondaryNavItems.map((item) => (
                      <NavItem key={item.path} item={item} isMobile={true} />
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <button className="btn btn-primary w-full">
                    <SafeIcon icon={FiTarget} />
                    Create New Project
                  </button>
                </div>
                <div className="pt-4 border-t border-gray-100">
                    <UserButton />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer for fixed navbar */}
      <div className="h-16"></div>
    </>
  );
};

export default Navbar;