import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  Shield, 
  Palette,
  Clock,
  Target,
  Users,
  TrendingUp,
  Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { UserButton } from "@/components/auth/UserButton";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

function SettingsContent() {
  const { user, signOut } = useAuth();
  const updateUserProfile = useMutation(api.users.updateUserProfile);
  
  const [profileForm, setProfileForm] = useState({
    name: user?.name || ""
  });

  const [preferencesForm, setPreferencesForm] = useState({
    pomodoroLength: user?.preferences?.pomodoroLength || 25,
    shortBreakLength: user?.preferences?.shortBreakLength || 5,
    longBreakLength: user?.preferences?.longBreakLength || 15,
    dailyGoal: user?.preferences?.dailyGoal || 120,
    notifications: user?.preferences?.notifications ?? true,
    theme: user?.preferences?.theme || "dark"
  });

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateUserProfile({
        name: profileForm.name
      });
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  const handleUpdatePreferences = async () => {
    try {
      await updateUserProfile({
        preferences: {
          pomodoroLength: preferencesForm.pomodoroLength,
          shortBreakLength: preferencesForm.shortBreakLength,
          longBreakLength: preferencesForm.longBreakLength,
          dailyGoal: preferencesForm.dailyGoal,
          notifications: preferencesForm.notifications,
          theme: preferencesForm.theme
        }
      });
      toast.success("Preferences updated successfully!");
    } catch (error) {
      toast.error("Failed to update preferences");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Mobile-Optimized Header */}
      <motion.header 
        className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-b border-gray-600"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center space-x-4 sm:space-x-8">
            <Link to="/dashboard" className="text-red-500 text-xl sm:text-2xl font-bold">
              PRODFLIX
            </Link>
            <nav className="hidden lg:flex space-x-6">
              <Link to="/dashboard" className="text-gray-200 hover:text-white transition-colors text-sm">
                Home
              </Link>
              <Link to="/my-list" className="text-gray-200 hover:text-white transition-colors text-sm">
                My List
              </Link>
              <Link to="/focus-rooms" className="text-gray-200 hover:text-white transition-colors text-sm">
                Focus Rooms
              </Link>
              <Link to="/analytics" className="text-gray-200 hover:text-white transition-colors text-sm">
                Analytics
              </Link>
              <Link to="/settings" className="bg-red-600 text-white px-3 py-2 rounded-md text-sm">
                Settings
              </Link>
            </nav>
          </div>
          <UserButton size={8} />
        </div>
      </motion.header>

      {/* Main Content - Mobile Optimized */}
      <main className="pt-16 sm:pt-20 px-4 sm:px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto"
        >
          {/* Header Section */}
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-4xl font-bold mb-1 sm:mb-2 text-white">Settings</h1>
            <p className="text-gray-200 text-sm sm:text-base">Manage your account and preferences</p>
          </div>

          {/* Settings Sections */}
          <div className="space-y-6 sm:space-y-8">
            {/* Profile Settings */}
            <Card className="bg-gray-800 border-gray-600">
              <CardHeader>
                <CardTitle className="text-white text-lg sm:text-xl font-bold">Profile Settings</CardTitle>
                <CardDescription className="text-gray-200">Update your personal information</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <form onSubmit={handleUpdateProfile} className="space-y-4 sm:space-y-6">
                  <div>
                    <Label htmlFor="name" className="text-white text-sm font-medium mb-2 block">
                      Display Name
                    </Label>
                    <Input
                      id="name"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                      placeholder="Enter your name"
                      className="bg-gray-700 border-gray-500 text-white placeholder-gray-300 focus:border-red-500 focus:ring-red-500 text-base h-12"
                    />
                  </div>
                  
                  <Button 
                    type="submit"
                    className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white h-12 font-medium"
                  >
                    Update Profile
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Focus Preferences */}
            <Card className="bg-gray-800 border-gray-600">
              <CardHeader>
                <CardTitle className="text-white text-lg sm:text-xl font-bold">Focus Preferences</CardTitle>
                <CardDescription className="text-gray-200">Customize your focus session settings</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <Label htmlFor="pomodoroLength" className="text-white text-sm font-medium mb-2 block">
                      Pomodoro Length (minutes)
                    </Label>
                    <Input
                      id="pomodoroLength"
                      type="number"
                      value={preferencesForm.pomodoroLength}
                      onChange={(e) => setPreferencesForm({...preferencesForm, pomodoroLength: parseInt(e.target.value)})}
                      className="bg-gray-700 border-gray-500 text-white focus:border-red-500 focus:ring-red-500 text-base h-12"
                    />
                  </div>

                  <div>
                    <Label htmlFor="shortBreakLength" className="text-white text-sm font-medium mb-2 block">
                      Short Break (minutes)
                    </Label>
                    <Input
                      id="shortBreakLength"
                      type="number"
                      value={preferencesForm.shortBreakLength}
                      onChange={(e) => setPreferencesForm({...preferencesForm, shortBreakLength: parseInt(e.target.value)})}
                      className="bg-gray-700 border-gray-500 text-white focus:border-red-500 focus:ring-red-500 text-base h-12"
                    />
                  </div>

                  <div>
                    <Label htmlFor="longBreakLength" className="text-white text-sm font-medium mb-2 block">
                      Long Break (minutes)
                    </Label>
                    <Input
                      id="longBreakLength"
                      type="number"
                      value={preferencesForm.longBreakLength}
                      onChange={(e) => setPreferencesForm({...preferencesForm, longBreakLength: parseInt(e.target.value)})}
                      className="bg-gray-700 border-gray-500 text-white focus:border-red-500 focus:ring-red-500 text-base h-12"
                    />
                  </div>

                  <div>
                    <Label htmlFor="dailyGoal" className="text-white text-sm font-medium mb-2 block">
                      Daily Goal (minutes)
                    </Label>
                    <Input
                      id="dailyGoal"
                      type="number"
                      value={preferencesForm.dailyGoal}
                      onChange={(e) => setPreferencesForm({...preferencesForm, dailyGoal: parseInt(e.target.value)})}
                      className="bg-gray-700 border-gray-500 text-white focus:border-red-500 focus:ring-red-500 text-base h-12"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="notifications" className="text-white text-sm font-medium">
                      Enable Notifications
                    </Label>
                    <p className="text-gray-300 text-xs mt-1">Get reminders for breaks and sessions</p>
                  </div>
                  <Switch
                    id="notifications"
                    checked={preferencesForm.notifications}
                    onCheckedChange={(checked: boolean) => setPreferencesForm({...preferencesForm, notifications: checked})}
                  />
                </div>

                <Button 
                  onClick={handleUpdatePreferences}
                  className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white h-12 font-medium"
                >
                  Save Preferences
                </Button>
              </CardContent>
            </Card>

            {/* Account Actions */}
            <Card className="bg-gray-800 border-gray-600">
              <CardHeader>
                <CardTitle className="text-white text-lg sm:text-xl font-bold">Account</CardTitle>
                <CardDescription className="text-gray-200">Manage your account settings</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                    <div>
                      <h3 className="text-white font-medium">Sign Out</h3>
                      <p className="text-gray-300 text-sm">Sign out of your account</p>
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        signOut();
                        toast.success("Signed out successfully");
                      }}
                      className="w-full sm:w-auto border-gray-500 text-white hover:bg-gray-700 h-12"
                    >
                      Sign Out
                    </Button>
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

export default function Settings() {
  return (
    <Protected>
      <SettingsContent />
    </Protected>
  );
}