// TODO: THIS IS THE DEFAULT DASHBOARD PAGE THAT THE USER WILL SEE AFTER AUTHENTICATION. ADD MAIN FUNCTIONALITY HERE.
// This is the entry point for users who have just signed in

import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { 
  Play, 
  Pause, 
  Plus, 
  Clock, 
  Target, 
  TrendingUp,
  Star,
  Users,
  Settings,
  Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserButton } from "@/components/auth/UserButton";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";

function DashboardContent() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const pinnedTasks = useQuery(api.tasks.getPinnedTasks);
  const priorityTasks = useQuery(api.tasks.getTodaysPriorityTasks);
  const activeSession = useQuery(api.focus.getActiveSession);
  const todaysStats = useQuery(api.focus.getTodaysFocusStats);
  
  // Add mutation for starting focus sessions
  const startFocusSession = useMutation(api.focus.startFocusSession);

  const sidebarItems = [
    { id: "home", label: "Home", icon: <Play className="w-5 h-5" />, path: "/dashboard" },
    { id: "tasks", label: "My List", icon: <Star className="w-5 h-5" />, path: "/my-list" },
    { id: "focus", label: "Focus Rooms", icon: <Users className="w-5 h-5" />, path: "/focus-rooms" },
    { id: "analytics", label: "Analytics", icon: <TrendingUp className="w-5 h-5" />, path: "/analytics" },
    { id: "settings", label: "Settings", icon: <Settings className="w-5 h-5" />, path: "/settings" },
    ...(user?.role === "admin" ? [{ id: "admin", label: "Admin", icon: <Settings className="w-5 h-5" />, path: "/admin" }] : []),
  ];

  // Handle starting a focus session
  const handleStartFocusSession = async (taskId?: string) => {
    try {
      await startFocusSession({
        taskId: taskId as any,
        type: "pomodoro",
        plannedDuration: 25,
      });
      toast.success("Focus session started!");
    } catch (error) {
      toast.error("Failed to start focus session");
    }
  };

  // Handle quick focus (no specific task)
  const handleQuickFocus = () => {
    handleStartFocusSession();
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Enhanced Mobile Header */}
      <motion.header 
        className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-b border-gray-700"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-4">
          <div className="flex items-center space-x-4 sm:space-x-8">
            <Link to="/dashboard" className="text-red-500 text-2xl sm:text-3xl font-bold">
              PRODFLIX
            </Link>
            {/* Mobile Navigation */}
            <nav className="hidden lg:flex space-x-6">
              {sidebarItems.map((item) => (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all font-medium ${
                    item.path === "/dashboard" 
                      ? "bg-red-600 text-white shadow-lg" 
                      : "text-gray-300 hover:text-white hover:bg-gray-800"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="text-white hover:bg-gray-800">
              <Search className="w-5 h-5" />
            </Button>
            <UserButton size={10} />
          </div>
        </div>
      </motion.header>

      {/* Main Content with Better Spacing */}
      <main className="pt-24 px-4 sm:px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto space-y-8"
        >
          {/* Enhanced Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl sm:text-5xl font-bold mb-3 text-white">
              Welcome back, {user?.name || "Productivity Hero"}!
            </h1>
            <p className="text-gray-300 text-lg">Ready for another productive session?</p>
          </div>

          {/* Active Session Card - Enhanced */}
          {activeSession && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="bg-gradient-to-r from-red-600 to-red-700 border-red-500 shadow-xl">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-semibold mb-2 text-white">Focus Session Active</h3>
                      <p className="text-red-100">
                        {activeSession.type} • {activeSession.plannedDuration} minutes
                      </p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-2xl font-mono text-white">
                        25:00
                      </div>
                      <Button variant="secondary" className="bg-white text-red-600 hover:bg-gray-100">
                        <Pause className="w-4 h-4 mr-2" />
                        Pause
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Enhanced Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <Card className="bg-gray-900 border-gray-700 hover:border-gray-600 transition-all">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm font-medium">Focus Time Today</p>
                    <p className="text-2xl sm:text-3xl font-bold text-white">
                      {todaysStats?.totalFocusTime || 0}m
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-700 hover:border-gray-600 transition-all">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm font-medium">Sessions</p>
                    <p className="text-2xl sm:text-3xl font-bold text-white">
                      {todaysStats?.totalSessions || 0}
                    </p>
                  </div>
                  <Target className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-700 hover:border-gray-600 transition-all">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm font-medium">Streak</p>
                    <p className="text-2xl sm:text-3xl font-bold text-white">
                      {user?.currentStreak || 0} days
                    </p>
                  </div>
                  <Star className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-700 hover:border-gray-600 transition-all">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm font-medium">Level</p>
                    <p className="text-2xl sm:text-3xl font-bold text-white">
                      {user?.level || 1}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Top Picks Section */}
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-white">Top Picks for You Today</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {priorityTasks?.slice(0, 6).map((task) => (
                <motion.div
                  key={task._id}
                  whileHover={{ scale: 1.02 }}
                  className="bg-gray-900 rounded-xl p-6 border border-gray-700 hover:border-gray-600 transition-all cursor-pointer shadow-lg"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-white text-lg truncate">{task.title}</h3>
                    <Badge 
                      variant={
                        task.priority === "urgent" ? "destructive" :
                        task.priority === "high" ? "default" :
                        task.priority === "medium" ? "secondary" : "outline"
                      }
                      className="font-medium"
                    >
                      {task.priority}
                    </Badge>
                  </div>
                  {task.description && (
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                      {task.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      {task.estimatedTime && (
                        <span className="font-medium">{task.estimatedTime}m</span>
                      )}
                    </div>
                    <Button 
                      size="sm" 
                      className="bg-red-600 hover:bg-red-700 text-white font-medium shadow-lg"
                      onClick={() => handleStartFocusSession(task._id)}
                    >
                      <Play className="w-3 h-3 mr-1" />
                      Start
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Enhanced My List Section */}
          {pinnedTasks && pinnedTasks.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl sm:text-3xl font-bold text-white">My List</h2>
                <Link to="/my-list">
                  <Button variant="outline" size="sm" className="border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white">
                    View All
                  </Button>
                </Link>
              </div>
              <div className="flex space-x-4 overflow-x-auto pb-4">
                {pinnedTasks.map((task) => (
                  <motion.div
                    key={task._id}
                    whileHover={{ scale: 1.05 }}
                    className="flex-shrink-0 w-64 bg-gray-900 rounded-xl p-6 border border-gray-700 hover:border-gray-600 transition-all cursor-pointer shadow-lg"
                  >
                    <h3 className="font-semibold mb-2 truncate text-white text-lg">{task.title}</h3>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-3">
                      {task.description || "No description"}
                    </p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="border-gray-600 text-gray-300">
                        {task.priority}
                      </Badge>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-gray-400 hover:text-white hover:bg-gray-800"
                        onClick={() => handleStartFocusSession(task._id)}
                      >
                        <Play className="w-3 h-3" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Enhanced Quick Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button 
              className="bg-red-600 hover:bg-red-700 text-white font-medium shadow-lg h-14 text-lg"
              onClick={() => navigate("/my-list")}
            >
              <Plus className="w-5 h-5 mr-2" />
              New Task
            </Button>
            <Button 
              variant="outline" 
              className="border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white h-14 text-lg font-medium"
              onClick={handleQuickFocus}
            >
              <Play className="w-5 h-5 mr-2" />
              Quick Focus
            </Button>
            <Button 
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white h-14 text-lg font-medium"
              onClick={() => navigate("/focus-rooms")}
            >
              <Users className="w-5 h-5 mr-2" />
              Join Focus Room
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

export default function Dashboard() {
  return (
    <Protected>
      <DashboardContent />
    </Protected>
  );
}