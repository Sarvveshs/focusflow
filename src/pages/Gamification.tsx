import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useFocusSession } from "@/contexts/FocusSessionContext";
import { 
  Trophy, 
  Star, 
  Target, 
  Award, 
  TrendingUp,
  Crown,
  Gift,
  Zap,
  Search,
  Medal,
  Flame,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { UserButton } from "@/components/auth/UserButton";
import { Link } from "react-router";
import { toast } from "sonner";

function GamificationContent() {
  const { user } = useAuth();
  const { state: sessionState } = useFocusSession();
  
  const userStats = useQuery(api.gamification.getUserStats);
  const leaderboard = useQuery(api.gamification.getLeaderboard);
  const availableRewards = useQuery(api.gamification.getAvailableRewards);
  const claimReward = useMutation(api.gamification.claimReward);

  // Navigation items with admin access
  const navigationItems = [
    { label: "Home", path: "/dashboard" },
    { label: "My List", path: "/my-list" },
    { label: "Focus Rooms", path: "/focus-rooms" },
    { label: "Analytics", path: "/analytics" },
    { label: "Gamification", path: "/gamification", active: true },
    { label: "Settings", path: "/settings" },
    ...(user?.role === "admin" ? [{ label: "Admin", path: "/admin" }] : []),
  ];

  // Calculate level progress
  const currentLevel = userStats?.level || 1;
  const currentPoints = userStats?.points || 0;
  const pointsForNextLevel = currentLevel * 1000;
  const pointsInCurrentLevel = currentPoints % 1000;
  const levelProgress = (pointsInCurrentLevel / pointsForNextLevel) * 100;

  // Handle reward claiming
  const handleClaimReward = async (rewardId: string) => {
    try {
      await claimReward({ rewardId });
      toast.success("Reward claimed successfully!");
    } catch (error) {
      toast.error("Failed to claim reward");
    }
  };

  // Badge categories
  const badgeCategories = {
    focus: { icon: <Target className="w-5 h-5" />, color: "bg-blue-500" },
    streak: { icon: <Flame className="w-5 h-5" />, color: "bg-orange-500" },
    tasks: { icon: <CheckCircle className="w-5 h-5" />, color: "bg-green-500" },
    collaboration: { icon: <Users className="w-5 h-5" />, color: "bg-purple-500" },
    achievement: { icon: <Trophy className="w-5 h-5" />, color: "bg-yellow-500" },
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
            <h1 className="text-3xl sm:text-5xl font-bold mb-3">Gamification Hub</h1>
            <p className="text-muted-foreground text-lg">Track your progress and earn rewards</p>
          </div>

          {/* My Stats Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm font-medium">Total Points</p>
                    <p className="text-3xl font-bold">{currentPoints.toLocaleString()}</p>
                  </div>
                  <Star className="w-8 h-8 text-blue-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm font-medium">Current Level</p>
                    <p className="text-3xl font-bold">{currentLevel}</p>
                  </div>
                  <Crown className="w-8 h-8 text-purple-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-orange-100 text-sm font-medium">Streak Days</p>
                    <p className="text-3xl font-bold">{userStats?.currentStreak || 0}</p>
                  </div>
                  <Flame className="w-8 h-8 text-orange-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm font-medium">Focus Time</p>
                    <p className="text-3xl font-bold">{userStats?.totalFocusTime || 0}h</p>
                  </div>
                  <Target className="w-8 h-8 text-green-200" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Level Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5" />
                <span>Level Progress</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Level {currentLevel}</span>
                  <span className="text-sm text-muted-foreground">
                    {pointsInCurrentLevel} / {pointsForNextLevel} points
                  </span>
                </div>
                <Progress value={levelProgress} className="h-3" />
                <p className="text-sm text-muted-foreground">
                  {pointsForNextLevel - pointsInCurrentLevel} points until next level
                </p>
              </div>
            </CardContent>
          </Card>

          {/* My Rewards Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Earned Badges */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Award className="w-5 h-5" />
                  <span>My Badges</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {userStats?.badges && userStats.badges.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {userStats.badges.map((badge, index) => (
                      <motion.div
                        key={index}
                        whileHover={{ scale: 1.05 }}
                        className="flex flex-col items-center p-4 bg-muted rounded-lg"
                      >
                        <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center mb-2">
                          <Medal className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-sm font-medium text-center">{badge}</span>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Award className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No badges earned yet</p>
                    <p className="text-sm text-muted-foreground">Complete focus sessions to earn your first badge!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Available Rewards */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Gift className="w-5 h-5" />
                  <span>Available Rewards</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {availableRewards && availableRewards.length > 0 ? (
                  <div className="space-y-4">
                    {availableRewards.map((reward) => (
                      <motion.div
                        key={reward.id}
                        whileHover={{ scale: 1.02 }}
                        className="flex items-center justify-between p-4 bg-muted rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                            <Gift className="w-5 h-5 text-primary-foreground" />
                          </div>
                          <div>
                            <h4 className="font-medium">{reward.name}</h4>
                            <p className="text-sm text-muted-foreground">{reward.description}</p>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleClaimReward(reward.id)}
                          className="bg-primary hover:bg-primary/90"
                        >
                          Claim
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Gift className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No rewards available</p>
                    <p className="text-sm text-muted-foreground">Keep focusing to unlock rewards!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Leaderboard */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Trophy className="w-5 h-5" />
                <span>Leaderboard</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {leaderboard && leaderboard.length > 0 ? (
                <div className="space-y-4">
                  {leaderboard.map((entry, index) => (
                    <motion.div
                      key={entry.userId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center justify-between p-4 rounded-lg ${
                        entry.userId === user?._id ? 'bg-primary/10 border border-primary/20' : 'bg-muted'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          index === 0 ? 'bg-yellow-500 text-white' :
                          index === 1 ? 'bg-gray-400 text-white' :
                          index === 2 ? 'bg-orange-600 text-white' :
                          'bg-muted-foreground text-white'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{entry.name || 'Anonymous'}</p>
                          <p className="text-sm text-muted-foreground">Level {entry.level}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{entry.points.toLocaleString()} pts</p>
                        <p className="text-sm text-muted-foreground">{entry.totalFocusTime}h focus</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No leaderboard data available</p>
                </div>
              )}
            </CardContent>
          </Card>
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
