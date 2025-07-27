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
  Search,
  CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserButton } from "@/components/auth/UserButton";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/ThemeToggle";

function DashboardContent() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const pinnedTasks = useQuery(api.tasks.getPinnedTasks);
  const priorityTasks = useQuery(api.tasks.getTodaysPriorityTasks);
  const activeSession = useQuery(api.focus.getActiveSession);
  const todaysStats = useQuery(api.focus.getTodaysFocusStats);
  
  // Add mutation for starting focus sessions
  const startFocusSession = useMutation(api.focus.startFocusSession);
  const pauseFocusSession = useMutation(api.focus.pauseFocusSession);
  const completeFocusSession = useMutation(api.focus.completeFocusSession);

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
  const handleQuickFocus = async () => {
    try {
      await startFocusSession({
        type: "pomodoro",
        plannedDuration: 25,
      });
      toast.success("Quick focus session started!");
    } catch (error) {
      toast.error("Failed to start focus session");
    }
  };

  // Handle pause focus session
  const handlePauseFocusSession = async () => {
    if (!activeSession) return;
    try {
      await pauseFocusSession({ sessionId: activeSession._id });
      toast.success("Focus session paused");
    } catch (error) {
      toast.error("Failed to pause session");
    }
  };

  // Handle complete focus session
  const handleCompleteFocusSession = async () => {
    if (!activeSession) return;
    try {
      await completeFocusSession({ 
        sessionId: activeSession._id,
        actualDuration: activeSession.plannedDuration 
      });
      toast.success("Focus session completed!");
    } catch (error) {
      toast.error("Failed to complete session");
    }
  };

  // Calculate remaining time for active session
  const getRemainingTime = (session: any) => {
    if (!session) return { minutes: 0, seconds: 0 };
    
    const elapsed = Math.floor((Date.now() - session.startedAt) / 1000);
    const totalSeconds = session.plannedDuration * 60;
    const remaining = Math.max(0, totalSeconds - elapsed);
    
    return {
      minutes: Math.floor(remaining / 60),
      seconds: remaining % 60
    };
  };

  const remainingTime = activeSession ? getRemainingTime(activeSession) : { minutes: 0, seconds: 0 };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Enhanced Mobile Header - Match Focus Rooms Style */}
      <motion.header 
        className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border"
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
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="hover:bg-muted">
              <Search className="w-5 h-5" />
            </Button>
            <ThemeToggle />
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
            <h1 className="text-3xl sm:text-5xl font-bold mb-3">
              Welcome back, {user?.name || "Productivity Hero"}!
            </h1>
            <p className="text-muted-foreground text-lg">Ready for another productive session?</p>
          </div>

          {/* Active Session Card - Enhanced and Functional */}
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
                        {String(remainingTime.minutes).padStart(2, '0')}:
                        {String(remainingTime.seconds).padStart(2, '0')}
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          variant="secondary" 
                          size="sm"
                          className="bg-white text-red-600 hover:bg-gray-100"
                          onClick={handlePauseFocusSession}
                        >
                          <Pause className="w-4 h-4 mr-2" />
                          Pause
                        </Button>
                        <Button 
                          variant="secondary" 
                          size="sm"
                          className="bg-green-600 text-white hover:bg-green-700"
                          onClick={handleCompleteFocusSession}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Complete
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Enhanced Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <Card className="hover:shadow-md transition-all">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Focus Time Today</p>
                    <p className="text-2xl sm:text-3xl font-bold">
                      {todaysStats?.totalFocusTime || 0}m
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Sessions</p>
                    <p className="text-2xl sm:text-3xl font-bold">
                      {todaysStats?.totalSessions || 0}
                    </p>
                  </div>
                  <Target className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Streak</p>
                    <p className="text-2xl sm:text-3xl font-bold">
                      {user?.currentStreak || 0} days
                    </p>
                  </div>
                  <Star className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Level</p>
                    <p className="text-2xl sm:text-3xl font-bold">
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
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">Top Picks for You Today</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {priorityTasks?.slice(0, 6).map((task) => (
                <motion.div
                  key={task._id}
                  whileHover={{ scale: 1.02 }}
                  className="bg-card rounded-xl p-6 border hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-lg truncate">{task.title}</h3>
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
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                      {task.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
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
                <h2 className="text-2xl sm:text-3xl font-bold">My List</h2>
                <Link to="/my-list">
                  <Button variant="outline" size="sm" className="hover:bg-muted">
                    View All
                  </Button>
                </Link>
              </div>
              <div className="flex space-x-4 overflow-x-auto pb-4">
                {pinnedTasks.map((task) => (
                  <motion.div
                    key={task._id}
                    whileHover={{ scale: 1.05 }}
                    className="flex-shrink-0 w-64 bg-card rounded-xl p-6 border hover:shadow-md transition-all cursor-pointer"
                  >
                    <h3 className="font-semibold mb-2 truncate text-lg">{task.title}</h3>
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                      {task.description || "No description"}
                    </p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">
                        {task.priority}
                      </Badge>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="hover:bg-muted"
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
              className="hover:bg-muted h-14 text-lg font-medium"
              onClick={handleQuickFocus}
            >
              <Play className="w-5 h-5 mr-2" />
              Quick Focus
            </Button>
            <Button 
              variant="outline"
              className="hover:bg-muted h-14 text-lg font-medium"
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