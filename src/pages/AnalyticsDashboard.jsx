import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { TrendingUp, Users, MapPin, Award } from 'lucide-react'
import ChartCard from '../components/ChartCard'
import { useDarkMode } from '../contexts/DarkModeContext'
import { fadeInUp, staggerContainer } from '../utils/motion'

const AnalyticsDashboard = ({ employees }) => {
  const { isDarkMode } = useDarkMode()
  
  // Define chart colors for dark mode
  const chartColors = {
    text: isDarkMode ? '#F3F4F6' : '#374151',
    grid: isDarkMode ? '#4B5563' : '#E5E7EB',
    tooltipBg: isDarkMode ? '#374151' : '#FFFFFF',
    tooltipBorder: isDarkMode ? '#6B7280' : '#E5E7EB'
  }
  const totalEmployees = employees.length
  const locations = [...new Set(employees.map(emp => emp.location))]
  const totalLocations = locations.length
  
  const avgScore = employees.length > 0 ? employees.reduce((acc, emp) => {
    if (!emp.subjects || emp.subjects.length === 0) return acc + (emp.overallScore || 0)
    // Use overallScore if available, otherwise calculate from subjects
    const empScore = emp.overallScore || emp.subjects.reduce((sum, sub) => sum + (sub.marks || 0), 0) / emp.subjects.length
    return acc + empScore
  }, 0) / employees.length : 0

  const topPerformer = employees.reduce((best, emp) => {
    const empScore = emp.overallScore || 0
    const bestScore = best.overallScore || 0
    return empScore > bestScore ? emp : best
  }, {})

  const locationData = locations.map(location => {
    const locationEmployees = employees.filter(emp => emp.location === location)
    return {
      name: location,
      count: locationEmployees.length,
      avgScore: locationEmployees.length > 0 ? 
        locationEmployees.reduce((acc, emp) => acc + (emp.overallScore || 0), 0) / locationEmployees.length : 0
    }
  })

  const subjectPerformance = employees.reduce((acc, emp) => {
    if (!emp.subjects) return acc
    emp.subjects.forEach(sub => {
      const score = sub.marks || 0
      if (!acc[sub.name]) acc[sub.name] = []
      acc[sub.name].push(score)
    })
    return acc
  }, {})

  const subjectData = Object.entries(subjectPerformance).map(([name, scores]) => ({
    subject: name,
    average: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length),
    count: scores.length
  }))

  const performanceDistribution = [
    { name: 'Excellent (90-100)', value: 0, color: '#10B981' },
    { name: 'Good (80-89)', value: 0, color: '#3B82F6' },
    { name: 'Average (70-79)', value: 0, color: '#F59E0B' },
    { name: 'Below Average (<70)', value: 0, color: '#EF4444' }
  ]

  employees.forEach(emp => {
    const empScore = emp.overallScore || 0
    if (empScore >= 90) performanceDistribution[0].value++
    else if (empScore >= 80) performanceDistribution[1].value++
    else if (empScore >= 70) performanceDistribution[2].value++
    else performanceDistribution[3].value++
  })

  const stats = [
    { title: 'Total Employees', value: totalEmployees, icon: Users, color: 'bg-blue-500' },
    { title: 'Locations', value: totalLocations, icon: MapPin, color: 'bg-green-500' },
    { title: 'Average Score', value: `${Math.round(avgScore)}%`, icon: TrendingUp, color: 'bg-purple-500' },
    { title: 'Top Performer', value: topPerformer.name || 'N/A', icon: Award, color: 'bg-orange-500' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2 font-heading transition-colors">Analytics Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-300 text-lg transition-colors">Comprehensive insights and performance analytics</p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <motion.div
                key={stat.title}
                variants={fadeInUp}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 dark:text-gray-300 text-sm font-medium transition-colors">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1 transition-colors">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.color}`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <ChartCard title="Performance Distribution" description="Employee performance breakdown">
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={performanceDistribution}
                  cx="50%"
                  cy="45%"
                  outerRadius={85}
                  innerRadius={35}
                  dataKey="value"
                  label={({ name, value, percent }) => 
                    value > 0 ? `${(percent * 100).toFixed(0)}%` : ''
                  }
                  labelLine={false}
                  labelStyle={{ 
                    fill: '#FFFFFF', 
                    fontSize: '14px', 
                    fontWeight: 'bold',
                    textAnchor: 'middle'
                  }}
                >
                  {performanceDistribution.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color}
                      stroke={isDarkMode ? "#FFFFFF" : "#000000"}
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name) => [value, name]}
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    border: `1px solid ${chartColors.tooltipBorder}`,
                    borderRadius: '12px',
                    color: chartColors.text,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Custom Legend */}
            <div className="grid grid-cols-2 gap-2 mt-4 px-4">
              {performanceDistribution.map((entry, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div 
                    className="w-4 h-4 rounded-sm"
                    style={{ backgroundColor: entry.color }}
                  ></div>
                  <span className="text-xs text-gray-600 dark:text-gray-300 transition-colors">
                    {entry.name}: {entry.value}
                  </span>
                </div>
              ))}
            </div>
          </ChartCard>

          <ChartCard title="Location Performance" description="Average scores by location">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={locationData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: chartColors.text }}
                  axisLine={{ stroke: chartColors.grid }}
                  tickLine={{ stroke: chartColors.grid }}
                />
                <YAxis 
                  tick={{ fill: chartColors.text }}
                  axisLine={{ stroke: chartColors.grid }}
                  tickLine={{ stroke: chartColors.grid }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    border: `1px solid ${chartColors.tooltipBorder}`,
                    borderRadius: '8px',
                    color: chartColors.text
                  }}
                />
                <Bar dataKey="avgScore" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ChartCard title="Subject Performance" description="Average scores across subjects">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={subjectData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis 
                  type="number" 
                  tick={{ fill: chartColors.text }}
                  axisLine={{ stroke: chartColors.grid }}
                  tickLine={{ stroke: chartColors.grid }}
                />
                <YAxis 
                  dataKey="subject" 
                  type="category" 
                  width={80}
                  tick={{ fill: chartColors.text, fontSize: '12px' }}
                  axisLine={{ stroke: chartColors.grid }}
                  tickLine={{ stroke: chartColors.grid }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    border: `1px solid ${chartColors.tooltipBorder}`,
                    borderRadius: '8px',
                    color: chartColors.text
                  }}
                />
                <Bar dataKey="average" fill="#10B981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Employee Count by Location" description="Distribution of employees">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={locationData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis 
                  dataKey="name"
                  tick={{ fill: chartColors.text }}
                  axisLine={{ stroke: chartColors.grid }}
                  tickLine={{ stroke: chartColors.grid }}
                />
                <YAxis 
                  tick={{ fill: chartColors.text }}
                  axisLine={{ stroke: chartColors.grid }}
                  tickLine={{ stroke: chartColors.grid }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    border: `1px solid ${chartColors.tooltipBorder}`,
                    borderRadius: '8px',
                    color: chartColors.text
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#8B5CF6" 
                  strokeWidth={3} 
                  dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsDashboard