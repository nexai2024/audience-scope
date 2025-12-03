'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiUsers,
  FiMessageSquare,
  FiTarget,
  FiCalendar,
  FiChevronRight,
  FiFilter,
  FiSearch,
  FiAlertCircle,
  FiTrendingUp,
  FiBarChart2,
} = FiIcons;

const ProjectManager = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingProject, setEditingProject] = useState(null);
  const [error, setError] = useState('');

  // Form state for create/edit
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  // Queries
  const user = useQuery(api.myFunctions.getCurrentUser);
  const userProjects = useQuery(api.myFunctions.getUserProjects);
  const projectPersonas = useQuery(api.myFunctions.getProjectPersonas,
    selectedProject ? { projectId: selectedProject._id } : 'skip'
  );
  const projectCommunities = useQuery(api.communities.getCommunitiesByProject,
    selectedProject ? { projectId: selectedProject._id } : 'skip'
  );
  const projectPosts = useQuery(api.myFunctions.getProjectPosts,
    selectedProject ? { projectId: selectedProject._id, limit: 10 } : 'skip'
  );

  // Mutations
  const createProject = useMutation(api.myFunctions.createProject);
  const updateProjectStatus = useMutation(api.myFunctions.updateProjectStatus);

  // Filter projects based on search and status
  const filteredProjects = userProjects?.filter(project => {
    const matchesSearch = !searchQuery ||
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = filterStatus === 'all' || project.status === filterStatus;

    return matchesSearch && matchesStatus;
  }) || [];

  const statusOptions = [
    { id: 'all', name: 'All Projects', color: 'bg-gray-100 text-gray-700' },
    { id: 'draft', name: 'Draft', color: 'bg-yellow-100 text-yellow-700' },
    { id: 'analyzed', name: 'Analyzed', color: 'bg-blue-100 text-blue-700' },
    { id: 'personas_generated', name: 'Personas Generated', color: 'bg-purple-100 text-purple-700' },
    { id: 'completed', name: 'Completed', color: 'bg-green-100 text-green-700' },
  ];

  useEffect(() => {
    if (filteredProjects.length > 0 && !selectedProject) {
      setSelectedProject(filteredProjects[0]);
    }
  }, [filteredProjects]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.description.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    setError('');

    try {
      if (editingProject) {
        // Update existing project (would need updateProject mutation)
        console.log('Update project functionality not implemented yet');
      } else {
        const projectId = await createProject({
          name: formData.name,
          description: formData.description,
        });

        if (projectId) {
          setShowCreateModal(false);
          setFormData({ name: '', description: '' });
          setEditingProject(null);
          // Select the newly created project
          const newProject = { _id: projectId, name: formData.name, description: formData.description };
          setSelectedProject(newProject);
        }
      }
    } catch (error) {
      console.error('Failed to save project:', error);
      setError(error instanceof Error ? error.message : 'Failed to save project');
    }
  };

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;

    // In a real implementation, you'd have a deleteProject mutation
    console.log('Delete project functionality not implemented yet');
    setShowDeleteModal(false);
    setProjectToDelete(null);
  };

  const handleStatusChange = async (projectId, newStatus) => {
    try {
      await updateProjectStatus({
        projectId,
        status: newStatus,
      });
    } catch (error) {
      console.error('Failed to update project status:', error);
      setError('Failed to update project status');
    }
  };

  const getStatusColor = (status) => {
    const option = statusOptions.find(opt => opt.id === status);
    return option ? option.color : 'bg-gray-100 text-gray-700';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'draft': return <FiEdit2 className="text-sm" />;
      case 'analyzed': return <FiBarChart2 className="text-sm" />;
      case 'personas_generated': return <FiUsers className="text-sm" />;
      case 'completed': return <FiEye className="text-sm" />;
      default: return <FiTarget className="text-sm" />;
    }
  };

  // Authentication check
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <SafeIcon icon={FiAlertCircle} className="text-yellow-600 text-2xl mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-yellow-800 mb-2">Authentication Required</h2>
          <p className="text-yellow-700">Please sign in to manage your projects.</p>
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
              Project Management
            </h1>
            <p className="text-xl text-gray-600">
              Manage your audience analysis projects and track progress.
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setEditingProject(null);
              setFormData({ name: '', description: '' });
              setShowCreateModal(true);
            }}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors flex items-center"
          >
            <SafeIcon icon={FiPlus} className="mr-2" />
            New Project
          </motion.button>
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

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <SafeIcon icon={FiSearch} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search projects by name or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="md:w-48">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {statusOptions.map(option => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Project Stats */}
        {userProjects && userProjects.length > 0 && (
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">📁</span>
                <SafeIcon icon={FiTarget} className="text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{userProjects.length}</div>
              <div className="text-sm text-gray-600">Total Projects</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">🔬</span>
                <SafeIcon icon={FiBarChart2} className="text-green-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {userProjects.filter(p => p.status === 'analyzed').length}
              </div>
              <div className="text-sm text-gray-600">Analyzed</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">👥</span>
                <SafeIcon icon={FiUsers} className="text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {userProjects.filter(p => p.status === 'personas_generated').length}
              </div>
              <div className="text-sm text-gray-600">With Personas</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">🎯</span>
                <SafeIcon icon={FiTrendingUp} className="text-orange-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {userProjects.filter(p => p.status === 'completed').length}
              </div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
          </div>
        )}

        {/* Projects List */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {filteredProjects.length === 0 ? (
            <div className="col-span-full">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
                <SafeIcon icon={FiAlertCircle} className="text-gray-400 text-4xl mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No Projects Found</h3>
                <p className="text-gray-500 mb-4">
                  {searchQuery || filterStatus !== 'all'
                    ? 'Try adjusting your search or filters.'
                    : 'Create your first project to get started.'
                  }
                </p>
                {(!searchQuery && filterStatus === 'all') && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setEditingProject(null);
                      setFormData({ name: '', description: '' });
                      setShowCreateModal(true);
                    }}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    <SafeIcon icon={FiPlus} className="mr-2" />
                    Create Your First Project
                  </motion.button>
                )}
              </div>
            </div>
          ) : (
            filteredProjects.map((project, index) => (
              <motion.div
                key={project._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 * index }}
                className={`bg-white rounded-2xl shadow-sm border-2 p-6 cursor-pointer transition-all duration-200 hover:shadow-md ${
                  selectedProject?._id === project._id
                    ? 'border-indigo-500 ring-2 ring-indigo-200'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedProject(project)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                      {project.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{project.name}</h3>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                        <SafeIcon icon={getStatusIcon(project.status)} className="mr-1" />
                        {statusOptions.find(opt => opt.id === project.status)?.name || project.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingProject(project);
                        setFormData({ name: project.name, description: project.description });
                        setShowCreateModal(true);
                      }}
                      className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                    >
                      <SafeIcon icon={FiEdit2} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setProjectToDelete(project);
                        setShowDeleteModal(true);
                      }}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <SafeIcon icon={FiTrash2} />
                    </button>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{project.description}</p>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center space-x-1">
                    <SafeIcon icon={FiCalendar} />
                    <span>{format(project.createdAt, 'MMM dd, yyyy')}</span>
                  </div>
                  {project.updatedAt && project.updatedAt !== project.createdAt && (
                    <span>Updated {format(project.updatedAt, 'MMM dd')}</span>
                  )}
                </div>

                {/* Quick Stats */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center space-x-4 text-xs">
                    {projectPersonas && projectPersonas.length > 0 && (
                      <div className="flex items-center space-x-1">
                        <SafeIcon icon={FiUsers} />
                        <span>{projectPersonas.length} personas</span>
                      </div>
                    )}
                    {projectCommunities && projectCommunities.length > 0 && (
                      <div className="flex items-center space-x-1">
                        <FiMessageSquare className="w-3 h-3" />
                        <span>{projectCommunities.length} communities</span>
                      </div>
                    )}
                    {projectPosts && projectPosts.length > 0 && (
                      <div className="flex items-center space-x-1">
                        <SafeIcon icon={FiMessageCircle} />
                        <span>{projectPosts.length} posts</span>
                      </div>
                    )}
                  </div>
                  <SafeIcon icon={FiChevronRight} className="text-gray-400" />
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Selected Project Details */}
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {selectedProject.name} - Details
            </h2>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Information</h3>
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-500">Description</span>
                    <p className="text-gray-900">{selectedProject.description}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Status</span>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedProject.status)}`}>
                      <SafeIcon icon={getStatusIcon(selectedProject.status)} className="mr-1" />
                      {statusOptions.find(opt => opt.id === selectedProject.status)?.name || selectedProject.status}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Created</span>
                    <p className="text-gray-900">{format(selectedProject.createdAt, 'MMMM dd, yyyy • h:mm a')}</p>
                  </div>
                  {selectedProject.updatedAt && selectedProject.updatedAt !== selectedProject.createdAt && (
                    <div>
                      <span className="text-sm text-gray-500">Last Updated</span>
                      <p className="text-gray-900">{format(selectedProject.updatedAt, 'MMMM dd, yyyy • h:mm a')}</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <a
                      href="/personas"
                      className="flex items-center justify-center px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors"
                    >
                      <SafeIcon icon={FiUsers} className="mr-2" />
                      View Personas
                    </a>
                    <a
                      href="/communities"
                      className="flex items-center justify-center px-4 py-2 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
                    >
                      <FiMessageSquare className="mr-2" />
                      Communities
                    </a>
                    <a
                      href="/content"
                      className="flex items-center justify-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      <SafeIcon icon={FiMessageCircle} className="mr-2" />
                      Content Analysis
                    </a>
                    <a
                      href="/analytics"
                      className="flex items-center justify-center px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
                    >
                      <SafeIcon icon={FiBarChart2} className="mr-2" />
                      Analytics
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {editingProject ? 'Edit Project' : 'Create New Project'}
            </h3>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter project name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                  placeholder="Describe your product or service"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingProject(null);
                    setFormData({ name: '', description: '' });
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  {editingProject ? 'Update Project' : 'Create Project'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && projectToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-4">Delete Project</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{projectToDelete.name}"? This action cannot be undone.
            </p>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setProjectToDelete(null);
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteProject}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete Project
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ProjectManager;