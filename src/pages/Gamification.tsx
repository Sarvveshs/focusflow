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
    streakDays: user?.currentStreak || 7,
    totalFocusTime: user?.totalFocusTime || 1440, // in minutes
    nextLevelPoints: 1500,
    currentLevelPoints: 1000,
  };

  const badgeCategories = {
    focus: { icon: <Clock className="w-5 h-5" />, color: "bg-blue-500" },
    tasks: { icon: <CheckCircle className="w-5 h-5" />, color: "bg-green-500" },
    collaboration: { icon: <Users className="w-5 h-5" />, color: "bg-purple-500" },
    streak: { icon: <Zap className="w-5 h-5" />, color: "bg-yellow-500" },
  };

  const mockBadges = [
    { id: "1", name: "Focus Master", description: "Complete 50 focus sessions", category: "focus", earned: true, earnedAt: Date.now() - 86400000 },
    { id: "2", name: "Task Crusher", description: "Complete 100 tasks", category: "tasks", earned: true, earnedAt: Date.now() - 172800000 },
    { id: "3", name: "Team Player", description: "Join 10 focus rooms", category: "collaboration", earned: false },
    { id: "4", name: "Streak Legend", description: "Maintain 30-day streak", category: "streak", earned: false },
  ];

  const mockLeaderboard = [
    { rank: 1, name: "Alex Chen", points: 2500, level: 8 },
    { rank: 2, name: "Sarah Johnson", points: 2200, level: 7 },
    { rank: 3, name: "Mike Wilson", points: 1800, level: 6 },
    { rank: 4, name: user?.name || "You", points: mockStats.totalPoints, level: mockStats.currentLevel },
    { rank: 5, name: "Emma Davis", points: 1100, level: 4 },
  ];

  const mockRewards = [
    { id: "1", name: "Custom Theme", description: "Unlock exclusive dark theme", pointsCost: 500, available: true },
    { id: "2", name: "Priority Support", description: "Get priority customer support", pointsCost: 1000, available: true },
    { id: "3", name: "Advanced Analytics", description: "Unlock detailed productivity insights", pointsCost: 1500, available: false },
  ];

  const handleClaimReward = async (rewardId: string, pointsCost: number) => {
    if (mockStats.totalPoints < pointsCost) {
      toast.error("Not enough points to claim this reward");
      return;
    }

    try {
      await claimReward({ rewardId });
      toast.success("Reward claimed successfully!");
    } catch (error) {
      toast.error("Failed to claim reward");
    }
  };

  const getLevelProgress = () => {
    const progress = ((mockStats.totalPoints - mockStats.currentLevelPoints) / (mockStats.nextLevelPoints - mockStats.currentLevelPoints)) * 100;
    return Math.min(Math.max(progress, 0), 100);
  };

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
            <h1 className="text-3xl sm:text-5xl font-bold mb-3">Gamification</h1>
            <p className="text-muted-foreground text-lg">Track your progress and earn rewards</p>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center space-x-2 bg-muted rounded-lg p-1 mb-6">
            <Button
              variant={activeTab === "stats" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("stats")}
              className="h-10 px-4 text-sm font-medium"
            >
              <Trophy className="w-4 h-4 mr-2" />
              My Stats
            </Button>
            <Button
              variant={activeTab === "rewards" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("rewards")}
              className="h-10 px-4 text-sm font-medium"
            >
              <Gift className="w-4 h-4 mr-2" />
              My Rewards
            </Button>
            <Button
              variant={activeTab === "leaderboard" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("leaderboard")}
              className="h-10 px-4 text-sm font-medium"
            >
              <Crown className="w-4 h-4 mr-2" />
              Leaderboard
            </Button>
          </div>

          {/* Stats Tab */}
          {activeTab === "stats" && (
            <div className="space-y-6">
              {/* Level Progress */}
              <Card className="bg-gradient-to-r from-purple-600 to-blue-600 border-purple-500 shadow-xl">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-white mb-1">Level {mockStats.currentLevel}</h3>
                      <p className="text-purple-100">
                        {mockStats.totalPoints - mockStats.currentLevelPoints} / {mockStats.nextLevelPoints - mockStats.currentLevelPoints} XP
                      </p>
                    </div>
                    <div className="text-4xl font-bold text-white">
                      {mockStats.totalPoints}
                    </div>
                  </div>
                  <Progress value={getLevelProgress()} className="h-3 mb-2" />
                  <p className="text-purple-100 text-sm">
                    {mockStats.nextLevelPoints - mockStats.totalPoints} XP to next level
                  </p>
                </CardContent>
              </Card>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="hover:shadow-md transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">Total Points</p>
                        <p className="text-3xl font-bold">{mockStats.totalPoints}</p>
                      </div>
                      <Star className="w-8 h-8 text-yellow-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">Current Level</p>
                        <p className="text-3xl font-bold">{mockStats.currentLevel}</p>
                      </div>
                      <Trophy className="w-8 h-8 text-purple-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">Streak Days</p>
                        <p className="text-3xl font-bold">{mockStats.streakDays}</p>
                      </div>
                      <Zap className="w-8 h-8 text-orange-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">Focus Time</p>
                        <p className="text-3xl font-bold">{Math.floor(mockStats.totalFocusTime / 60)}h</p>
                      </div>
                      <Clock className="w-8 h-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Badges Section */}
              <div>
                <h2 className="text-2xl font-bold mb-6">Badges & Achievements</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {mockBadges.map((badge) => (
                    <Card key={badge.id} className={`${badge.earned ? 'border-green-500 bg-green-50 dark:bg-green-950' : 'border-gray-300'} transition-all`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div className={`p-3 rounded-full ${badgeCategories[badge.category as keyof typeof badgeCategories].color} text-white`}>
                            {badgeCategories[badge.category as keyof typeof badgeCategories].icon}
                          </div>
                          {badge.earned && (
                            <Badge variant="default" className="bg-green-600 text-white">
                              Earned
                            </Badge>
                          )}
                        </div>
                        <h3 className="font-semibold text-lg mb-2">{badge.name}</h3>
                        <p className="text-muted-foreground text-sm mb-4">{badge.description}</p>
                        {badge.earned && badge.earnedAt && (
                          <p className="text-xs text-muted-foreground">
                            Earned {new Date(badge.earnedAt).toLocaleDateString()}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Rewards Tab */}
          {activeTab === "rewards" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Available Rewards</h2>
                <div className="flex items-center space-x-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  <span className="font-semibold">{mockStats.totalPoints} Points</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mockRewards.map((reward) => (
                  <Card key={reward.id} className="hover:shadow-md transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-semibold text-lg">{reward.name}</h3>
                        <Badge variant={reward.available ? "default" : "secondary"}>
                          {reward.pointsCost} pts
                        </Badge>
                      </div>
                      <p className="text-muted-foreground text-sm mb-4">{reward.description}</p>
                      <Button 
                        className="w-full"
                        disabled={!reward.available || mockStats.totalPoints < reward.pointsCost}
                        onClick={() => handleClaimReward(reward.id, reward.pointsCost)}
                      >
                        {mockStats.totalPoints < reward.pointsCost ? "Not Enough Points" : "Claim Reward"}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Leaderboard Tab */}
          {activeTab === "leaderboard" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Global Leaderboard</h2>
              
              <Card>
                <CardContent className="p-0">
                  <div className="space-y-0">
                    {mockLeaderboard.map((entry, index) => (
                      <div 
                        key={entry.rank}
                        className={`flex items-center justify-between p-6 border-b last:border-b-0 ${
                          entry.name === user?.name ? 'bg-primary/10 border-primary/20' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                            entry.rank === 1 ? 'bg-yellow-500 text-white' :
                            entry.rank === 2 ? 'bg-gray-400 text-white' :
                            entry.rank === 3 ? 'bg-orange-500 text-white' :
                            'bg-muted text-muted-foreground'
                          }`}>
                            {entry.rank}
                          </div>
                          <div>
                            <p className="font-semibold">{entry.name}</p>
                            <p className="text-sm text-muted-foreground">Level {entry.level}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span className="font-semibold">{entry.points}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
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