import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { 
  Trophy, 
  Star, 
  Target, 
  Clock, 
  TrendingUp,
  Gift,
  Crown,
  Zap,
  CheckCircle,
  Users,
  Settings,
  Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { UserButton } from "@/components/auth/UserButton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

function GamificationContent() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"stats" | "rewards" | "leaderboard">("stats");

  // Navigation items
  const navigationItems = [
    { label: "Home", path: "/dashboard" },
    { label: "My List", path: "/my-list" },
    { label: "Focus Rooms", path: "/focus-rooms" },
    { label: "Analytics", path: "/analytics" },
    { label: "Gamification", path: "/gamification", active: true },
    { label: "Settings", path: "/settings" },
    ...(user?.role === "admin" ? [{ label: "Admin", path: "/admin" }] : []),
  ];

  // Convex queries and mutations
  const userStats = useQuery(api.gamification.getUserStats, {});
  const leaderboard = useQuery(api.gamification.getLeaderboard, {});
  const availableRewards = useQuery(api.gamification.getAvailableRewards, {});
  const claimReward = useMutation(api.gamification.claimReward);

  // Mock data for demonstration
  const mockStats = {
    totalPoints: user?.points || 1250,
    currentLevel: user?.level || 5,
    streakDays: user?.currentStreak || 12,
    totalFocusTime: user?.totalFocusTime || 2400, // in minutes
    nextLevelPoints: 1500,
    currentLevelPoints: 1000,
  };

  const mockBadges = [
    { id: "first_session", name: "First Focus", description: "Complete your first focus session", icon: "🎯", earned: true },
    { id: "week_streak", name: "Week Warrior", description: "Maintain a 7-day streak", icon: "🔥", earned: true },
    { id: "early_bird", name: "Early Bird", description: "Start a session before 8 AM", icon: "🌅", earned: false },
    { id: "night_owl", name: "Night Owl", description: "Complete a session after 10 PM", icon: "🦉", earned: true },
    { id: "marathon", name: "Marathon", description: "Focus for 4+ hours in a day", icon: "🏃", earned: false },
    { id: "social", name: "Social Butterfly", description: "Join 5 focus rooms", icon: "🦋", earned: true },
  ];

  const mockLeaderboard = [
    { rank: 1, name: "Alex Chen", points: 3200, level: 8, avatar: "👨‍💻" },
    { rank: 2, name: "Sarah Kim", points: 2800, level: 7, avatar: "👩‍🎨" },
    { rank: 3, name: "Mike Johnson", points: 2400, level: 6, avatar: "👨‍🔬" },
    { rank: 4, name: user?.name || "You", points: mockStats.totalPoints, level: mockStats.currentLevel, avatar: "🎯" },
    { rank: 5, name: "Emma Davis", points: 1100, level: 4, avatar: "👩‍💼" },
  ];

  const handleClaimReward = async (rewardId: string) => {
    try {
      await claimReward({ rewardId });
      toast.success("Reward claimed successfully!");
    } catch (error) {
      toast.error("Failed to claim reward");
    }
  };

  const levelProgress = ((mockStats.totalPoints - mockStats.currentLevelPoints) / (mockStats.nextLevelPoints - mockStats.currentLevelPoints)) * 100;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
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
            <nav className="hidden lg:flex space-x-6">
              {navigationItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all font-medium ${
                    item.active 
                      ? "bg-red-600 text-white shadow-lg" 
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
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

      {/* Main Content */}
      <main className="pt-24 px-4 sm:px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto space-y-8"
        >
          {/* Header Section */}
          <div className="mb-8">
            <h1 className="text-3xl sm:text-5xl font-bold mb-3">Gamification Dashboard</h1>
            <p className="text-muted-foreground text-lg">Track your progress and earn rewards</p>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
            {[
              { id: "stats", label: "My Stats", icon: <TrendingUp className="w-4 h-4" /> },
              { id: "rewards", label: "My Rewards", icon: <Gift className="w-4 h-4" /> },
              { id: "leaderboard", label: "Leaderboard", icon: <Trophy className="w-4 h-4" /> },
            ].map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "ghost"}
                className={`flex items-center space-x-2 ${
                  activeTab === tab.id ? "bg-background shadow-sm" : ""
                }`}
                onClick={() => setActiveTab(tab.id as any)}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </Button>
            ))}
          </div>

          {/* Stats Tab */}
          {activeTab === "stats" && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Level Progress */}
              <Card className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-purple-500/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-bold">Level {mockStats.currentLevel}</h3>
                      <p className="text-muted-foreground">
                        {mockStats.totalPoints - mockStats.currentLevelPoints} / {mockStats.nextLevelPoints - mockStats.currentLevelPoints} XP to next level
                      </p>
                    </div>
                    <Crown className="w-12 h-12 text-yellow-500" />
                  </div>
                  <Progress value={levelProgress} className="h-3" />
                </CardContent>
              </Card>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                <Card className="hover:shadow-md transition-all">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">Total Points</p>
                        <p className="text-2xl sm:text-3xl font-bold">{mockStats.totalPoints.toLocaleString()}</p>
                      </div>
                      <Star className="w-8 h-8 text-yellow-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-all">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">Current Level</p>
                        <p className="text-2xl sm:text-3xl font-bold">{mockStats.currentLevel}</p>
                      </div>
                      <Target className="w-8 h-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-all">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">Streak Days</p>
                        <p className="text-2xl sm:text-3xl font-bold">{mockStats.streakDays}</p>
                      </div>
                      <Zap className="w-8 h-8 text-orange-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-all">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">Focus Time</p>
                        <p className="text-2xl sm:text-3xl font-bold">{Math.floor(mockStats.totalFocusTime / 60)}h</p>
                      </div>
                      <Clock className="w-8 h-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {/* Rewards Tab */}
          {activeTab === "rewards" && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mockBadges.map((badge) => (
                  <motion.div
                    key={badge.id}
                    whileHover={{ scale: 1.02 }}
                    className={`p-6 rounded-xl border transition-all ${
                      badge.earned 
                        ? "bg-green-500/10 border-green-500/20" 
                        : "bg-card border-border"
                    }`}
                  >
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="text-4xl">{badge.icon}</div>
                      <div>
                        <h3 className="font-semibold text-lg">{badge.name}</h3>
                        <p className="text-muted-foreground text-sm">{badge.description}</p>
                      </div>
                    </div>
                    {badge.earned ? (
                      <Badge className="bg-green-600 text-white">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Earned
                      </Badge>
                    ) : (
                      <Badge variant="outline">Not Earned</Badge>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Available Rewards */}
              <Card>
                <CardHeader>
                  <CardTitle>Available Rewards</CardTitle>
                  <CardDescription>Claim your milestone rewards</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                    <div>
                      <h4 className="font-medium">Focus Master Badge</h4>
                      <p className="text-sm text-muted-foreground">Complete 100 focus sessions</p>
                    </div>
                    <Button 
                      onClick={() => handleClaimReward("focus_master")}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Claim Reward
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Leaderboard Tab */}
          {activeTab === "leaderboard" && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Trophy className="w-6 h-6 text-yellow-500" />
                    <span>Global Leaderboard</span>
                  </CardTitle>
                  <CardDescription>See how you rank against other users</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockLeaderboard.map((entry) => (
                      <motion.div
                        key={entry.rank}
                        whileHover={{ scale: 1.01 }}
                        className={`flex items-center justify-between p-4 rounded-lg transition-all ${
                          entry.name === (user?.name || "You") 
                            ? "bg-red-500/10 border border-red-500/20" 
                            : "bg-muted"
                        }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            entry.rank === 1 ? "bg-yellow-500 text-black" :
                            entry.rank === 2 ? "bg-gray-400 text-black" :
                            entry.rank === 3 ? "bg-amber-600 text-white" :
                            "bg-muted-foreground text-background"
                          }`}>
                            {entry.rank}
                          </div>
                          <div className="text-2xl">{entry.avatar}</div>
                          <div>
                            <h4 className="font-medium">{entry.name}</h4>
                            <p className="text-sm text-muted-foreground">Level {entry.level}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{entry.points.toLocaleString()}</p>
                          <p className="text-sm text-muted-foreground">points</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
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