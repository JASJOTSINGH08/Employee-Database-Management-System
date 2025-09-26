import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import EmployeeDatabase from './pages/EmployeeDatabase'
import AnalyticsDashboard from './pages/AnalyticsDashboard'
import { employeeAPI, handleAPIError } from './services/api'
import { DarkModeProvider } from './contexts/DarkModeContext'
import './App.css'

function App() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Load employees from API on component mount
  useEffect(() => {
    loadEmployees()
  }, [])

  const loadEmployees = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await employeeAPI.getAll()
      setEmployees(data)
    } catch (err) {
      const errorInfo = handleAPIError(err)
      setError(errorInfo.message)
      console.error('Failed to load employees:', errorInfo)
    } finally {
      setLoading(false)
    }
  }

  const updateEmployee = async (updatedEmployee) => {
    try {
      await employeeAPI.update(updatedEmployee.id, updatedEmployee)
      // Reload employees to get fresh data
      await loadEmployees()
      return { success: true }
    } catch (err) {
      const errorInfo = handleAPIError(err)
      console.error('Failed to update employee:', errorInfo)
      return { success: false, error: errorInfo.message }
    }
  }

  const addEmployee = async (newEmployee) => {
    try {
      await employeeAPI.create(newEmployee)
      // Reload employees to get fresh data
      await loadEmployees()
      return { success: true }
    } catch (err) {
      const errorInfo = handleAPIError(err)
      console.error('Failed to add employee:', errorInfo)
      return { success: false, error: errorInfo.message }
    }
  }

  const deleteEmployee = async (id) => {
    try {
      await employeeAPI.delete(id)
      // Reload employees to get fresh data
      await loadEmployees()
      return { success: true }
    } catch (err) {
      const errorInfo = handleAPIError(err)
      console.error('Failed to delete employee:', errorInfo)
      return { success: false, error: errorInfo.message }
    }
  }

  return (
    <DarkModeProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
          <Navbar />
                    <main className="pt-16">
            {error && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg">
                  <p className="font-medium">Connection Error</p>
                  <p className="text-sm">{error}</p>
                  <button 
                    onClick={loadEmployees}
                    className="mt-2 text-sm underline hover:no-underline"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}
            <Routes>
              <Route 
                path="/" 
                element={
                  <EmployeeDatabase 
                    employees={employees}
                    updateEmployee={updateEmployee}
                    addEmployee={addEmployee}
                    deleteEmployee={deleteEmployee}
                    loading={loading}
                    onRefresh={loadEmployees}
                  />
                } 
              />
              <Route 
                path="/analytics" 
                element={<AnalyticsDashboard employees={employees} />} 
              />
            </Routes>
        </main>
      </div>
    </Router>
    </DarkModeProvider>
  )
}

export default App