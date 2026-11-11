import { motion } from 'motion/react';
import { TrendingUp, Users, Bus, Clock, MapPin, Calendar } from 'lucide-react';

export function Analytics() {
  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl mb-2">Analytics & Reports</h1>
        <p className="text-gray-600">View performance metrics and generate reports</p>
      </div>

      {/* Key Metrics */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <motion.div
          className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <TrendingUp className="w-8 h-8 mb-3" />
          <div className="text-3xl mb-1">98.5%</div>
          <div className="text-sm text-blue-100">On-Time Performance</div>
        </motion.div>

        <motion.div
          className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Users className="w-8 h-8 mb-3" />
          <div className="text-3xl mb-1">45.2K</div>
          <div className="text-sm text-green-100">Monthly Passengers</div>
        </motion.div>

        <motion.div
          className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Bus className="w-8 h-8 mb-3" />
          <div className="text-3xl mb-1">1,850</div>
          <div className="text-sm text-purple-100">Daily Trips</div>
        </motion.div>

        <motion.div
          className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Clock className="w-8 h-8 mb-3" />
          <div className="text-3xl mb-1">12 min</div>
          <div className="text-sm text-orange-100">Avg Wait Time</div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {/* Passenger Trends */}
        <motion.div
          className="bg-white rounded-xl shadow-md p-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h2 className="text-xl mb-4">Weekly Passenger Trends</h2>
          <div className="h-64 flex items-end justify-around gap-4">
            {[65, 78, 85, 92, 88, 70, 45].map((height, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <motion.div
                  className="w-full bg-gradient-to-t from-blue-600 to-green-600 rounded-t-lg"
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                />
                <span className="text-xs text-gray-600">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][index]}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Route Performance */}
        <motion.div
          className="bg-white rounded-xl shadow-md p-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h2 className="text-xl mb-4">Route Performance</h2>
          <div className="space-y-4">
            {[
              { route: 'Route 1', percentage: 95, trips: 420 },
              { route: 'Route 2', percentage: 98, trips: 560 },
              { route: 'Route 3', percentage: 92, trips: 330 },
              { route: 'Route 4', percentage: 88, trips: 280 },
            ].map((item, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-700">{item.route}</span>
                  <span className="text-gray-600">{item.percentage}% • {item.trips} trips</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <motion.div
                    className="bg-gradient-to-r from-blue-600 to-green-600 h-3 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${item.percentage}%` }}
                    transition={{ duration: 1, delay: index * 0.2 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Additional Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <motion.div
          className="bg-white rounded-xl shadow-md p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl">156</div>
              <div className="text-sm text-gray-600">Trips Today</div>
            </div>
          </div>
          <div className="text-xs text-gray-500">+8% from yesterday</div>
        </motion.div>

        <motion.div
          className="bg-white rounded-xl shadow-md p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <MapPin className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="text-2xl">24</div>
              <div className="text-sm text-gray-600">Active Buses</div>
            </div>
          </div>
          <div className="text-xs text-gray-500">All routes covered</div>
        </motion.div>

        <motion.div
          className="bg-white rounded-xl shadow-md p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <div className="text-2xl">1,247</div>
              <div className="text-sm text-gray-600">Passengers Today</div>
            </div>
          </div>
          <div className="text-xs text-gray-500">Peak: 8:30 AM</div>
        </motion.div>
      </div>

      {/* Report Generation */}
      <motion.div
        className="mt-8 bg-gradient-to-r from-blue-50 to-green-50 rounded-xl shadow-md p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <h2 className="text-2xl mb-4">Generate Reports</h2>
        <p className="text-gray-600 mb-6">
          Export detailed analytics reports for specific time periods
        </p>
        <div className="flex flex-wrap gap-4">
          <button className="px-6 py-3 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg transition-colors">
            Daily Report
          </button>
          <button className="px-6 py-3 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg transition-colors">
            Weekly Report
          </button>
          <button className="px-6 py-3 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg transition-colors">
            Monthly Report
          </button>
          <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-green-600 text-white hover:from-blue-700 hover:to-green-700 rounded-lg transition-colors">
            Custom Report
          </button>
        </div>
      </motion.div>
    </div>
  );
}
