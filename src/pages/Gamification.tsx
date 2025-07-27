import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { 
  Trophy, 
  Target, 
  Flame, 
  Clock, 
  TrendingUp,
  Star,
  Award,
  Calendar,
  BarChart3,
  PieChart,
  Download,
  Search,
  Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserButton } from "@/components/auth/UserButton";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

function GamificationContent() {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState("Apr 13, 2022 - May 13, 2022");

  // Mock data for the analytics-style dashboard
  const stats = {
    tasksCompleted: 50,
    tasksPerDay: 0.5,
    hoursPerDay: 8,
    minsPerTask: 480,
    dayStreak: 7,
    level: 12,
    totalPoints: 2450,
    weeklyData: [
      { day: "6/6", tasks: 4, hours: 3.2, pomodoros: 8, breaks: 4 },
      { day: "6/7", tasks: 6, hours: 4.8, pomodoros: 12, breaks: 6 },
      { day: "6/8", tasks: 3, hours: 2.4, pomodoros: 6, breaks: 3 },
      { day: "6/9", tasks: 8, hours: 6.4, pomodoros: 16, breaks: 8 },
      { day: "6/10", tasks: 5, hours: 4.0, pomodoros: 10, breaks: 5 },
      { day: "6/11", tasks: 7, hours: 5.6, pomodoros: 14, breaks: 7 },
      { day: "6/12", tasks: 4, hours: 3.2, pomodoros: 8, breaks: 4 },
    ],
    timeDistribution: [
      { category: "Work", percentage: 45, color: "#10B981" },
      { category: "Personal", percentage: 25, color: "#8B5CF6" },
      { category: "Learning", percentage: 20, color: "#F59E0B" },
      { category: "Break", percentage: 10, color: "#EF4444" },
    ],
    tasks: [
      { name: "Task 01", difficulty: "Easy", progress: 100, color: "#10B981" },
      { name: "Task 02", difficulty: "Low", progress: 75, color: "#8B5CF6" },
      { name: "Task 03", difficulty: "Easy", progress: 90, color: "#10B981" },
      { name: "Task 04", difficulty: "Easy", progress: 60, color: "#10B981" },
    ]
  };

  const navigationItems = [
    { label: "Home", path: "/dashboard" },
    { label: "My List", path: "/my-list" },
    { label: "Focus Rooms", path: "/focus-rooms" },
    { label: "Analytics", path: "/analytics" },
    { label: "Gamification", path: "/gamification", active: true },
    { label: "Settings", path: "/settings" },
    ...(user?.role === "admin" ? [{ label: "Admin", path: "/admin" }] : []),
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <motion.header 
        className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-8">
            <Link to="/dashboard" className="text-red-500 text-3xl font-bold">
              PRODFLIX
            </Link>
            <nav className="hidden lg:flex space-x-6">
              {navigationItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all font-medium ${
                    item.active 
                      ? "bg-red-600 text-white shadow-lg" 
                      : "text-gray-400 hover:text-white hover:bg-gray-800"
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white hover:bg-gray-800">
              <Search className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white hover:bg-gray-800">
              <Filter className="w-5 h-5" />
            </Button>
            <UserButton size={10} />
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="pt-24 px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto space-y-6"
        >
          {/* Header Section */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">Reports</h1>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-400">All Lists</span>
                </div>
                <div className="flex items-center space-x-2 bg-gray-800 rounded-lg px-3 py-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{selectedPeriod}</span>
                </div>
              </div>
            </div>
            <Button className="bg-gray-800 hover:bg-gray-700 text-white border border-gray-700">
              <Download className="w-4 h-4 mr-2" />
              EXPORT PDF
            </Button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
            <motion.div 
              className="bg-gray-800 rounded-xl p-6 border border-gray-700"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-gray-400 text-sm font-medium mb-2">TASKS DONE</div>
              <div className="text-4xl font-bold">{stats.tasksCompleted}</div>
            </motion.div>

            <motion.div 
              className="bg-gray-800 rounded-xl p-6 border border-gray-700"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-gray-400 text-sm font-medium mb-2">TASKS PER DAY</div>
              <div className="text-4xl font-bold">{stats.tasksPerDay}</div>
            </motion.div>

            <motion.div 
              className="bg-gray-800 rounded-xl p-6 border border-gray-700"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-gray-400 text-sm font-medium mb-2">HOURS PER DAY</div>
              <div className="text-4xl font-bold">0{stats.hoursPerDay}</div>
            </motion.div>

            <motion.div 
              className="bg-gray-800 rounded-xl p-6 border border-gray-700"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-gray-400 text-sm font-medium mb-2">MINS PER TASK</div>
              <div className="text-4xl font-bold">{stats.minsPerTask}</div>
            </motion.div>

            <motion.div 
              className="bg-gray-800 rounded-xl p-6 border border-gray-700"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-gray-400 text-sm font-medium mb-2">DAY STREAK</div>
              <div className="text-4xl font-bold">0{stats.dayStreak}</div>
            </motion.div>

            <motion.div 
              className="bg-gray-800 rounded-xl p-6 border border-gray-700"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-gray-400 text-sm font-medium mb-2">LEVEL</div>
              <div className="text-4xl font-bold">{stats.level}</div>
            </motion.div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Bar Chart */}
            <motion.div 
              className="lg:col-span-2 bg-gray-800 rounded-xl p-6 border border-gray-700"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-purple-500 rounded"></div>
                    <span className="text-sm text-gray-400">TASKS</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded"></div>
                    <span className="text-sm text-gray-400">HOURS</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                    <span className="text-sm text-gray-400">POMODOROS</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-500 rounded"></div>
                    <span className="text-sm text-gray-400">BREAKS</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-gray-400 text-sm">2 TASKS</div>
                  <div className="text-gray-400 text-sm">5.1 HOURS</div>
                  <div className="text-gray-400 text-sm">12 POMODOROS</div>
                  <div className="text-gray-400 text-sm">6 BREAKS</div>
                </div>
              </div>
              
              {/* Mock Bar Chart */}
              <div className="flex items-end justify-between h-48 space-x-2">
                {stats.weeklyData.map((day, index) => (
                  <div key={day.day} className="flex flex-col items-center space-y-1 flex-1">
                    <div className="flex flex-col items-center space-y-1 w-full">
                      <div 
                        className="w-full bg-purple-500 rounded-t"
                        style={{ height: `${(day.tasks / 8) * 100}px` }}
                      ></div>
                      <div 
                        className="w-full bg-green-500"
                        style={{ height: `${(day.hours / 8) * 80}px` }}
                      ></div>
                      <div 
                        className="w-full bg-yellow-500"
                        style={{ height: `${(day.pomodoros / 16) * 60}px` }}
                      ></div>
                      <div 
                        className="w-full bg-blue-500 rounded-b"
                        style={{ height: `${(day.breaks / 8) * 40}px` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-400 mt-2">{day.day}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right Side Cards */}
            <div className="space-y-6">
              {/* Donut Chart */}
              <motion.div 
                className="bg-gray-800 rounded-xl p-6 border border-gray-700"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <div className="text-gray-400 text-sm font-medium mb-4">TIME BY LIST</div>
                <div className="flex items-center justify-center mb-4">
                  <div className="relative w-32 h-32">
                    <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="3"
                        strokeDasharray="45, 100"
                        strokeLinecap="round"
                      />
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="#8B5CF6"
                        strokeWidth="3"
                        strokeDasharray="25, 100"
                        strokeDashoffset="-45"
                        strokeLinecap="round"
                      />
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth="3"
                        strokeDasharray="20, 100"
                        strokeDashoffset="-70"
                        strokeLinecap="round"
                      />
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="#EF4444"
                        strokeWidth="3"
                        strokeDasharray="10, 100"
                        strokeDashoffset="-90"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
                <div className="space-y-2">
                  {stats.timeDistribution.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        ></div>
                        <span className="text-sm text-gray-300">{item.category}</span>
                      </div>
                      <div className="text-sm text-gray-400">{item.percentage}%</div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Tasks Progress */}
              <motion.div 
                className="bg-gray-800 rounded-xl p-6 border border-gray-700"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="text-gray-400 text-sm font-medium">TASKS</div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-xs text-gray-400">11% Easy</span>
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-xs text-gray-400">89% Low</span>
                  </div>
                </div>
                <div className="space-y-3">
                  {stats.tasks.map((task, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: task.color }}
                          ></div>
                          <span className="text-sm text-gray-300">{task.name}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${
                              task.difficulty === 'Easy' 
                                ? 'border-green-500 text-green-400' 
                                : 'border-purple-500 text-purple-400'
                            }`}
                          >
                            {task.difficulty}
                          </Badge>
                          <span className="text-xs text-gray-400">{task.progress}%</span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-1">
                        <div 
                          className="h-1 rounded-full transition-all duration-300"
                          style={{ 
                            width: `${task.progress}%`,
                            backgroundColor: task.color 
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>

          {/* Bottom Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <motion.div 
              className="bg-gray-800 rounded-xl p-6 border border-gray-700"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-gray-400 text-sm font-medium mb-2">MOST PRODUCTIVE HOUR</div>
              <div className="text-3xl font-bold">6-7pm</div>
            </motion.div>

            <motion.div 
              className="bg-gray-800 rounded-xl p-6 border border-gray-700"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-gray-400 text-sm font-medium mb-2">MOST PRODUCTIVE DAY</div>
              <div className="text-3xl font-bold">Thursday</div>
            </motion.div>

            <motion.div 
              className="bg-gray-800 rounded-xl p-6 border border-gray-700"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-gray-400 text-sm font-medium mb-2">MOST PRODUCTIVE MONTH</div>
              <div className="text-3xl font-bold">April '22</div>
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

export default function Gamification() {
  return (
    <Protected>
      <GamificationContent />
    </Protected>
  );
}