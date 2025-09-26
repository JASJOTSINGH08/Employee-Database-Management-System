import { motion } from 'framer-motion'
import { Edit, Trash2, MapPin, Hash, BookOpen } from 'lucide-react'
import { fadeInUp } from '../utils/motion'

const EmployeeCard = ({ employee, onEdit, onDelete }) => {
  // Safety check for employee data
  if (!employee) {
    return <div className="p-4 text-center text-gray-500">No employee data</div>
  }

  // Use overallScore from backend if available, otherwise calculate from subjects
  const averageScore = employee.overallScore || 0

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30'
    if (score >= 80) return 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30'
    if (score >= 70) return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/30'
    return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30'
  }

  const getPerformanceLevel = (score) => {
    if (score >= 90) return 'Excellent'
    if (score >= 80) return 'Good'
    if (score >= 70) return 'Average'
    return 'Needs Improvement'
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300 overflow-hidden">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1 font-heading transition-colors">{employee.name}</h3>
            <div className="flex items-center text-gray-600 dark:text-gray-300 text-sm mb-2 transition-colors">
              <Hash className="w-4 h-4 mr-1" />
              <span>{employee.employeeId}</span>
            </div>
            <div className="flex items-center text-gray-600 dark:text-gray-300 text-sm transition-colors">
              <MapPin className="w-4 h-4 mr-1" />
              <span>{employee.location}</span>
            </div>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => onEdit(employee)}
              className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(employee.id)}
              className="p-2 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors">Overall Performance</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(averageScore)}`}>
              {getPerformanceLevel(averageScore)}
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 transition-colors">
            <div 
              className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${averageScore}%` }}
            ></div>
          </div>
          <div className="text-right mt-1">
            <span className="text-sm font-bold text-gray-900 dark:text-white transition-colors">{Math.round(averageScore)}%</span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center text-gray-700 dark:text-gray-300 text-sm mb-2 transition-colors">
            <BookOpen className="w-4 h-4 mr-2" />
            <span className="font-medium">Subjects</span>
          </div>
          {employee.subjects && employee.subjects.length > 0 ? employee.subjects.map((subject, index) => {
            const score = subject.marks || 0 // marks is now a number
            const total = subject.total || 100
            return (
              <div key={index} className="flex justify-between items-center py-2 px-3 bg-gray-50 dark:bg-gray-700 rounded-lg transition-colors">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors">{subject.name}</span>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getScoreColor(score)}`}>
                    {score}/{total}
                  </span>
                </div>
              </div>
            )
          }) : (
            <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">
              No subjects assigned
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default EmployeeCard