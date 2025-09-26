import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Filter, Grid, List, Edit2, Trash2, Mail, MapPin, Award, X, Target, Upload, Paperclip, Download } from 'lucide-react'
import EmployeeCard from '../components/EmployeeCard'
import EditModal from '../components/EditModal'
import { fadeInUp, staggerContainer } from '../utils/motion'

const EmployeeDatabase = ({ employees, updateEmployee, addEmployee, deleteEmployee, loading, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterLocation, setFilterLocation] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [operationLoading, setOperationLoading] = useState(false)
  const [operationError, setOperationError] = useState(null)
  const [viewMode, setViewMode] = useState('table') // 'table' or 'cards'
  const [selectedSubject, setSelectedSubject] = useState(null)
  const [subjectModalEmployee, setSubjectModalEmployee] = useState(null)
  const [expandedAttachments, setExpandedAttachments] = useState({})
  const [uploadingFiles, setUploadingFiles] = useState({})

  // Complete list of available locations
  const allLocations = ['Chandigarh', 'Mumbai', 'Delhi', 'Bangalore', 'Ranchi', 'Chennai', 'Gujarat', 'Lucknow', 'Kolkata']
  
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emp.department.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesLocation = !filterLocation || emp.location === filterLocation
    return matchesSearch && matchesLocation
  })

  const handleEdit = (employee) => {
    setEditingEmployee(employee)
    setIsModalOpen(true)
  }

  const handleAdd = () => {
    setEditingEmployee(null)
    setIsModalOpen(true)
  }

  const handleSave = async (employeeData) => {
    setOperationLoading(true)
    setOperationError(null)
    
    try {
      let result
      if (editingEmployee) {
        result = await updateEmployee({ ...employeeData, id: editingEmployee.id })
      } else {
        result = await addEmployee(employeeData)
      }
      
      if (result.success) {
        setIsModalOpen(false)
        setEditingEmployee(null)
      } else {
        setOperationError(result.error || 'An error occurred')
      }
    } catch (error) {
      setOperationError('An unexpected error occurred')
    } finally {
      setOperationLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      setOperationLoading(true)
      setOperationError(null)
      
      try {
        const result = await deleteEmployee(id)
        if (!result.success) {
          setOperationError(result.error || 'Failed to delete employee')
        }
      } catch (error) {
        setOperationError('An unexpected error occurred')
      } finally {
        setOperationLoading(false)
      }
    }
  }

  const getPerformanceColor = (score) => {
    if (score >= 90) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
    if (score >= 80) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
    if (score >= 70) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
  }

  const getPerformanceLabel = (score) => {
    if (score >= 90) return 'Excellent'
    if (score >= 80) return 'Good'
    if (score >= 70) return 'Average'
    return 'Needs Improvement'
  }

  const handleSubjectClick = (subject, employee) => {
    setSelectedSubject(subject)
    setSubjectModalEmployee(employee)
  }

  const closeSubjectModal = () => {
    setSelectedSubject(null)
    setSubjectModalEmployee(null)
  }

  const toggleAttachmentsExpansion = (employeeId) => {
    setExpandedAttachments(prev => ({
      ...prev,
      [employeeId]: !prev[employeeId]
    }))
  }

  const handleFileUpload = async (employeeId, file) => {
    setUploadingFiles(prev => ({ ...prev, [employeeId]: true }))
    
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await fetch(`http://localhost:5000/api/upload/${employeeId}`, {
        method: 'POST',
        body: formData
      })
      
      if (response.ok) {
        // Refresh the employees data to get updated attachments
        onRefresh()
      }
    } catch (error) {
      console.error('Error uploading file:', error)
    } finally {
      setUploadingFiles(prev => ({ ...prev, [employeeId]: false }))
    }
  }

  const handleFileDelete = async (employeeId, filename) => {
    try {
      const response = await fetch(`http://localhost:5000/api/upload/${employeeId}/${filename}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        // Refresh the employees data to get updated attachments
        onRefresh()
      }
    } catch (error) {
      console.error('Error deleting file:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white font-heading transition-colors">Employee Database</h1>
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={loading}
                className="px-4 py-2 bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 text-white rounded-lg transition-colors text-sm"
              >
                {loading ? 'Loading...' : 'Refresh'}
              </button>
            )}
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-lg transition-colors">Manage and track employee information and performance</p>
          {operationError && (
            <div className="mt-4 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg">
              <p className="text-sm">{operationError}</p>
              <button 
                onClick={() => setOperationError(null)}
                className="mt-1 text-xs underline hover:no-underline"
              >
                Dismiss
              </button>
            </div>
          )}
        </motion.div>

        {/* Search and Controls */}
        <motion.div 
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8 transition-colors duration-300"
        >
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex-1 flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5 transition-colors" />
                <input
                  type="text"
                  placeholder="Search employees..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5 transition-colors" />
                <select
                  value={filterLocation}
                  onChange={(e) => setFilterLocation(e.target.value)}
                  className="pl-10 pr-8 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white transition-colors min-w-[150px] max-h-48 overflow-y-auto"
                  size="1"
                >
                  <option value="">All Locations</option>
                  {allLocations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* View Mode Toggle */}
              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('table')}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors ${
                    viewMode === 'table' 
                      ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm' 
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'
                  }`}
                >
                  <List className="w-4 h-4" />
                  <span className="text-sm font-medium">Table</span>
                </button>
                <button
                  onClick={() => setViewMode('cards')}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors ${
                    viewMode === 'cards' 
                      ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm' 
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'
                  }`}
                >
                  <Grid className="w-4 h-4" />
                  <span className="text-sm font-medium">Cards</span>
                </button>
              </div>

              <button
                onClick={handleAdd}
                disabled={operationLoading}
                className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors shadow-md"
              >
                <Plus className="w-5 h-5" />
                <span>{operationLoading ? 'Processing...' : 'Add Employee'}</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Showing {filteredEmployees.length} of {employees.length} employees
          </p>
        </div>

        {loading && employees.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading employees...</p>
          </div>
        ) : viewMode === 'table' ? (
          /* Table View */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full divide-y divide-gray-200 dark:divide-gray-700" style={{ minWidth: '100%' }}>
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-48">
                      Employee
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-44">
                      Position & Department
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-48">
                      Location & Contact
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-32">
                      Performance
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-36">
                      Subjects
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-44">
                      Attachments
                    </th>
                    <th className="px-4 py-4 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-24">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredEmployees.map((employee, index) => (
                    <motion.tr
                      key={employee.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      {/* Employee Info */}
                      <td className="px-4 py-4 whitespace-nowrap w-48">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                              {employee.name.charAt(0)}
                            </div>
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-32">
                              {employee.name}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {employee.employeeId}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Position & Department */}
                      <td className="px-4 py-4 whitespace-nowrap w-44">
                        <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {employee.position}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {employee.department}
                        </div>
                      </td>

                      {/* Location & Contact */}
                      <td className="px-4 py-4 whitespace-nowrap w-48">
                        <div className="flex items-center text-sm text-gray-900 dark:text-white mb-1">
                          <MapPin className="w-3 h-3 mr-1 text-gray-400 flex-shrink-0" />
                          <span className="truncate">{employee.location}</span>
                        </div>
                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                          <Mail className="w-3 h-3 mr-1 flex-shrink-0" />
                          <span className="truncate">{employee.email}</span>
                        </div>
                      </td>

                      {/* Performance */}
                      <td className="px-4 py-4 whitespace-nowrap w-32">
                        <div className="flex flex-col items-center">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPerformanceColor(employee.overallScore || 85)}`}>
                            {getPerformanceLabel(employee.overallScore || 85)}
                          </span>
                          <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {employee.overallScore || 85}%
                          </div>
                        </div>
                      </td>

                      {/* Subjects */}
                      <td className="px-4 py-4 whitespace-nowrap w-36">
                        <div className="flex flex-wrap gap-1">
                          {(employee.subjects || []).map((subject, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleSubjectClick(subject, employee)}
                              className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors cursor-pointer border border-transparent hover:border-blue-300 dark:hover:border-blue-600 truncate max-w-20"
                              title={typeof subject === 'string' ? subject : subject.name}
                            >
                              {typeof subject === 'string' ? subject : subject.name}
                            </button>
                          ))}
                          {(!employee.subjects || employee.subjects.length === 0) && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">No subjects</span>
                          )}
                        </div>
                      </td>

                      {/* Attachments */}
                      <td className="px-4 py-4 whitespace-nowrap w-44">
                        <div className="space-y-1">
                          {/* File Upload */}
                          <div className="flex items-center">
                            <input
                              type="file"
                              id={`file-upload-${employee.id}`}
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files[0]) {
                                  handleFileUpload(employee.id, e.target.files[0])
                                }
                              }}
                            />
                            <label
                              htmlFor={`file-upload-${employee.id}`}
                              className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium cursor-pointer transition-colors w-full justify-center ${
                                uploadingFiles[employee.id]
                                  ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                                  : 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-900/50'
                              }`}
                            >
                              <Upload className="w-3 h-3 mr-1" />
                              {uploadingFiles[employee.id] ? 'Uploading...' : 'Upload'}
                            </label>
                          </div>
                          
                          {/* Uploaded Files */}
                          <div className="space-y-1">
                            {(() => {
                              const attachments = employee.attachments || []
                              const isExpanded = expandedAttachments[employee.id]
                              const displayAttachments = isExpanded ? attachments : attachments.slice(0, 2)
                              
                              return (
                                <>
                                  {displayAttachments.map((file, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 rounded px-2 py-1"
                                    >
                                      <div className="flex items-center space-x-1 flex-1 min-w-0">
                                        <Paperclip className="w-3 h-3 text-gray-500 flex-shrink-0" />
                                        <span className="text-xs text-gray-700 dark:text-gray-300 truncate max-w-16" title={file.originalName}>
                                          {file.originalName}
                                        </span>
                                      </div>
                                      <div className="flex items-center space-x-1 flex-shrink-0">
                                        <a
                                          href={`http://localhost:5000${file.url}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                                        >
                                          <Download className="w-3 h-3" />
                                        </a>
                                        <button
                                          onClick={() => handleFileDelete(employee.id, file.filename)}
                                          className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                  {attachments.length > 2 && (
                                    <button
                                      onClick={() => toggleAttachmentsExpansion(employee.id)}
                                      className="w-full text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-center py-1 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors cursor-pointer"
                                      title="Click to show/hide all attachments"
                                    >
                                      {isExpanded ? 'Show less' : `+${attachments.length - 2} more`}
                                    </button>
                                  )}
                                  {attachments.length === 0 && (
                                    <p className="text-xs text-gray-500 dark:text-gray-400">No files</p>
                                  )}
                                </>
                              )
                            })()}
                          </div>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium w-24">
                        <div className="flex justify-end space-x-1">
                          <button
                            onClick={() => handleEdit(employee)}
                            disabled={operationLoading}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 disabled:opacity-50 p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors"
                            title="Edit employee"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(employee.id)}
                            disabled={operationLoading}
                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 disabled:opacity-50 p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                            title="Delete employee"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          /* Card View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEmployees.map((employee) => (
              <EmployeeCard
                key={employee.id}
                employee={employee}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {filteredEmployees.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center"
          >
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No employees found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">No employees match your current search criteria.</p>
            <button
              onClick={() => {
                setSearchTerm('')
                setFilterLocation('')
              }}
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
            >
              Clear filters
            </button>
          </motion.div>
        )}

        <EditModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setOperationError(null)
          }}
          employee={editingEmployee}
          onSave={handleSave}
          loading={operationLoading}
          error={operationError}
        />

        {/* Subject Score Modal */}
        {selectedSubject && subjectModalEmployee && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeSubjectModal();
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header with gradient background */}
              <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
              
              {/* Close button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  closeSubjectModal();
                }}
                className="absolute top-4 right-4 z-20 p-3 bg-white/90 hover:bg-white rounded-full transition-all duration-200 shadow-lg hover:shadow-xl border border-white/50 group"
                type="button"
              >
                <X className="w-5 h-5 text-gray-600 group-hover:text-red-500 transition-colors" />
              </button>

              {/* Content */}
              <div className="relative z-10 pt-8">
                {/* Employee info */}
                <div className="text-center mb-6">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-white to-blue-100 flex items-center justify-center font-bold text-2xl mx-auto mb-4 border-4 border-white shadow-xl text-blue-600">
                    {subjectModalEmployee.name.charAt(0)}
                  </div>
                  <div className="bg-gradient-to-r from-blue-600/90 to-purple-600/90 backdrop-blur-md rounded-xl px-6 py-3 mx-4 shadow-lg border border-white/20">
                    <h3 className="text-white font-bold text-xl">{subjectModalEmployee.name}</h3>
                    <p className="text-blue-100 text-sm font-medium">{subjectModalEmployee.employeeId}</p>
                  </div>
                </div>

                {/* Subject details */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mt-4 shadow-xl border border-gray-100 dark:border-gray-700">
                  <div className="text-center mb-6">
                    <h4 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
                      {typeof selectedSubject === 'string' ? selectedSubject : selectedSubject.name}
                    </h4>
                    <div className="flex items-center justify-center space-x-2 bg-blue-50 dark:bg-blue-900/20 rounded-full px-4 py-2 inline-flex">
                      <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      <span className="text-blue-700 dark:text-blue-300 font-medium">Performance Metrics</span>
                    </div>
                  </div>

                  {/* Score Display */}
                  <div className="space-y-4">
                    {typeof selectedSubject === 'object' && selectedSubject.marks !== undefined ? (
                      <>
                        {/* Current Score */}
                        <div className="text-center">
                          <div className="relative w-24 h-24 mx-auto mb-3">
                            <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 36 36">
                              <path
                                className="text-gray-300 dark:text-gray-600"
                                stroke="currentColor"
                                strokeWidth="3"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                              <path
                                className="text-blue-500"
                                stroke="currentColor"
                                strokeWidth="3"
                                fill="none"
                                strokeDasharray={`${(selectedSubject.marks / selectedSubject.total) * 100}, 100`}
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                                {Math.round((selectedSubject.marks / selectedSubject.total) * 100)}%
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Detailed Breakdown */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/20 rounded-xl p-4 text-center border border-blue-200 dark:border-blue-700 shadow-md">
                            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                              {selectedSubject.marks}
                            </div>
                            <div className="text-sm text-blue-700 dark:text-blue-300 font-medium">Marks Scored</div>
                          </div>
                          <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/20 rounded-xl p-4 text-center border border-purple-200 dark:border-purple-700 shadow-md">
                            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                              {selectedSubject.total}
                            </div>
                            <div className="text-sm text-purple-700 dark:text-purple-300 font-medium">Total Marks</div>
                          </div>
                        </div>

                        {/* Performance Bar */}
                        <div className="mt-6">
                          <div className="flex justify-between text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                            <span>Performance</span>
                            <span className="text-blue-600 dark:text-blue-400">{selectedSubject.marks}/{selectedSubject.total}</span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-4 shadow-inner">
                            <div
                              className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 h-4 rounded-full transition-all duration-1000 ease-out shadow-lg"
                              style={{ width: `${(selectedSubject.marks / selectedSubject.total) * 100}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Grade */}
                        <div className="text-center mt-4">
                          <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
                            (selectedSubject.marks / selectedSubject.total) * 100 >= 90 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              : (selectedSubject.marks / selectedSubject.total) * 100 >= 80
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                              : (selectedSubject.marks / selectedSubject.total) * 100 >= 70
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                              : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                          }`}>
                            <Award className="w-4 h-4 mr-2" />
                            {(selectedSubject.marks / selectedSubject.total) * 100 >= 90 ? 'Excellent' :
                             (selectedSubject.marks / selectedSubject.total) * 100 >= 80 ? 'Good' :
                             (selectedSubject.marks / selectedSubject.total) * 100 >= 70 ? 'Average' : 'Needs Improvement'}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Target className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">
                          No detailed scores available for this subject
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}

export default EmployeeDatabase 