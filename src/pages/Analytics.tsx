import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { 
  TrendingUp, 
  Clock, 
  Target, 
  Star, 
  Calendar,
  Trophy,
  Zap,
  BarChart3,
  PieChart,
  Activity,
  Award,
  Flame,
  CheckCircle,
  Brain,
  Users
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserButton } from "@/components/auth/UserButton";
import { Link } from "react-router";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell
} from "recharts";

function AnalyticsContent() {
  const { user } = useAuth();
  
  const todaysStats = useQuery(api.focus.getTodaysFocusStats);
  const focusHistory = useQuery(api.focus.getFocusHistory, { limit: 30 });
  const tasks = useQuery(api.tasks.getUserTasks, {});
  const pinnedTasks = useQuery(api.tasks.getPinnedTasks);

  // Calculate analytics data
  const totalTasks = tasks?.length || 0;
  const completedTasks = tasks?.filter(task => task.status === "completed").length || 0;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  const urgentTasks = tasks?.filter(task => task.priority === "urgent").length || 0;
  const highTasks = tasks?.filter(task => task.priority === "high").length || 0;
  const mediumTasks = tasks?.filter(task => task.priority === "medium").length || 0;
  const lowTasks = tasks?.filter(task => task.priority === "low").length || 0;

  // Mock data for charts (in a real app, this would come from the backend)
  const weeklyFocusData = [
    { day: 'Mon', minutes: 120, sessions: 5 },
    { day: 'Tue', minutes: 90, sessions: 4 },
    { day: 'Wed', minutes: 150, sessions: 6 },
    { day: 'Thu', minutes: 75, sessions: 3 },
    { day: 'Fri', minutes: 180, sessions: 7 },
    { day: 'Sat', minutes: 60, sessions: 2 },
    { day: 'Sun', minutes: 45, sessions: 2 },
  ];

  const priorityData = [
    { name: 'Urgent', value: urgentTasks, color: '#ef4444' },
    { name: 'High', value: highTasks, color: '#f97316' },
    { name: 'Medium', value: mediumTasks, color: '#eab308' },
    { name: 'Low', value: lowTasks, color: '#22c55e' },
  ];

  const productivityScore = Math.round(
    (completionRate * 0.4) + 
    ((todaysStats?.totalFocusTime || 0) / 120 * 100 * 0.3) + 
    ((user?.currentStreak || 0) * 10 * 0.3)
  );

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Netflix-style Header */}
      <motion.header 
        className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-sm border-b border-gray-800"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-8">
            <Link to="/dashboard" className="text-red-600 text-2xl font-bold">
              PRODFLIX
            </Link>
            <nav className="hidden md:flex space-x-6">
              <Link to="/dashboard" className="text-gray-400 hover:text-white transition-colors">
                Home
              </Link>
              <Link to="/my-list" className="text-gray-400 hover:text-white transition-colors">
                My List
              </Link>
              <Link to="/focus-rooms" className="text-gray-400 hover:text-white transition-colors">
                Focus Rooms
              </Link>
              <Link to="/analytics" className="bg-red-600 text-white px-3 py-2 rounded-md">
                Analytics
              </Link>
              <Link to="/settings" className="text-gray-400 hover:text-white transition-colors">
                Settings
              </Link>
            </nav>
          </div>
          <UserButton />
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="pt-20 px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto"
        >
          {/* Header Section */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Analytics Dashboard</h1>
            <p className="text-gray-400">Track your productivity and focus patterns</p>
          </div>

          {/* Key Metrics */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Productivity Score</p>
                    <p className="text-3xl font-bold text-green-500">{productivityScore}%</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {productivityScore >= 80 ? "Excellent!" : 
                       productivityScore >= 60 ? "Good progress" : 
                       "Room for improvement"}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Focus Time Today</p>
                    <p className="text-3xl font-bold text-blue-500">
                      {todaysStats?.totalFocusTime || 0}m
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {todaysStats?.totalSessions || 0} sessions
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Task Completion</p>
                    <p className="text-3xl font-bold text-purple-500">{completionRate}%</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {completedTasks}/{totalTasks} tasks
                    </p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Current Streak</p>
                    <p className="text-3xl font-bold text-orange-500">
                      {user?.currentStreak || 0}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      days in a row
                    </p>
                  </div>
                  <Flame className="w-8 h-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Weekly Focus Time Chart */}
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="w-5 h-5" />
                  <span>Weekly Focus Time</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weeklyFocusData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="day" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="minutes" fill="#DC2626" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Task Priority Distribution */}
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PieChart className="w-5 h-5" />
                  <span>Task Priority Distribution</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={priorityData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {priorityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
                <div className="flex justify-center space-x-4 mt-4">
                  {priorityData.map((item, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <span className="text-sm text-gray-400">
                        {item.name} ({item.value})
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity & Achievements */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recent Focus Sessions */}
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="w-5 h-5" />
                  <span>Recent Focus Sessions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {focusHistory?.slice(0, 5).map((session) => (
                    <div key={session._id} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-2 h-2 rounded-full ${
                          session.type === 'pomodoro' ? 'bg-red-500' :
                          session.type === 'deep_work' ? 'bg-blue-500' :
                          session.type === 'break' ? 'bg-green-500' : 'bg-purple-500'
                        }`}></div>
                        <div>
                          <p className="text-sm font-medium capitalize">
                            {session.type.replace('_', ' ')} Session
                          </p>
                          <p className="text-xs text-gray-400">
                            {new Date(session.startedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {session.actualDuration || session.plannedDuration}m
                        </p>
                        <p className="text-xs text-gray-400">
                          {session.distractions || 0} distractions
                        </p>
                      </div>
                    </div>
                  ))}
                  
                  {(!focusHistory || focusHistory.length === 0) && (
                    <div className="text-center py-8">
                      <Clock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                      <p className="text-gray-400">No focus sessions yet</p>
                      <p className="text-sm text-gray-500">Start your first session to see analytics</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Achievements & Badges */}
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Award className="w-5 h-5" />
                  <span>Achievements</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Sample achievements */}
                  <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
                    <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                      <Star className="w-5 h-5 text-black" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">First Task Completed</p>
                      <p className="text-xs text-gray-400">Complete your first task</p>
                    </div>
                    <Badge variant="secondary" className="ml-auto">
                      {completedTasks > 0 ? "Earned" : "Locked"}
                    </Badge>
                  </div>

                  <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                      <Clock className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Focus Master</p>
                      <p className="text-xs text-gray-400">Complete 10 focus sessions</p>
                    </div>
                    <Badge variant="secondary" className="ml-auto">
                      {(focusHistory?.length || 0) >= 10 ? "Earned" : "Locked"}
                    </Badge>
                  </div>

                  <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
                    <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                      <Flame className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Streak Keeper</p>
                      <p className="text-xs text-gray-400">Maintain a 7-day streak</p>
                    </div>
                    <Badge variant="secondary" className="ml-auto">
                      {(user?.currentStreak || 0) >= 7 ? "Earned" : "Locked"}
                    </Badge>
                  </div>

                  <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                      <Target className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Task Master</p>
                      <p className="text-xs text-gray-400">Complete 50 tasks</p>
                    </div>
                    <Badge variant="secondary" className="ml-auto">
                      {completedTasks >= 50 ? "Earned" : "Locked"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

export default function Analytics() {
  return (
    <Protected>
      <AnalyticsContent />
    </Protected>
  );
}