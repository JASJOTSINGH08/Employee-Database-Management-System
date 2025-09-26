import axios from 'axios'

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for adding auth tokens if needed
api.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if needed
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('❌ API Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor for handling common errors
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`)
    return response
  },
  (error) => {
    console.error('❌ API Response Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

// Employee API functions
export const employeeAPI = {
  // Test server connection
  test: async () => {
    try {
      const response = await api.get('/test')
      return response.data
    } catch (error) {
      throw error
    }
  },

  // Get all employees
  getAll: async () => {
    try {
      const response = await api.get('/employees')
      return response.data
    } catch (error) {
      throw error
    }
  },

  // Get single employee by ID
  getById: async (id) => {
    try {
      const response = await api.get(`/employees/${id}`)
      return response.data
    } catch (error) {
      throw error
    }
  },

  // Create new employee
  create: async (employeeData) => {
    try {
      const response = await api.post('/employees', employeeData)
      return response.data
    } catch (error) {
      throw error
    }
  },

  // Update employee
  update: async (id, employeeData) => {
    try {
      const response = await api.put(`/employees/${id}`, employeeData)
      return response.data
    } catch (error) {
      throw error
    }
  },

  // Delete employee
  delete: async (id) => {
    try {
      const response = await api.delete(`/employees/${id}`)
      return response.data
    } catch (error) {
      throw error
    }
  }
}

// Error handling helper
export const handleAPIError = (error) => {
  if (error.response) {
    // Server responded with error status
    const message = error.response.data?.error || error.response.data?.message || 'Server error occurred'
    return {
      type: 'server',
      message,
      status: error.response.status
    }
  } else if (error.request) {
    // Request was made but no response received
    return {
      type: 'network',
      message: 'Unable to connect to server. Please check if the backend is running.',
      status: null
    }
  } else {
    // Something else happened
    return {
      type: 'unknown',
      message: error.message || 'An unexpected error occurred',
      status: null
    }
  }
}

export default api