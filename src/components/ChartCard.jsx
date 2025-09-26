import { motion } from 'framer-motion'
import { fadeInUp } from '../utils/motion'

const ChartCard = ({ title, description, children }) => {
  return (
    <motion.div
      variants={fadeInUp}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300 p-6"
    >
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1 font-heading transition-colors">{title}</h3>
        {description && (
          <p className="text-gray-600 dark:text-gray-300 text-sm transition-colors">{description}</p>
        )}
      </div>
      <div className="w-full">
        {children}
      </div>
    </motion.div>
  )
}

export default ChartCard