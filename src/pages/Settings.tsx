import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  Palette, 
  Shield, 
  Database,
  Clock,
  Target,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Smartphone,
  Mail,
  Save,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserButton } from "@/components/auth/UserButton";
import { useState } from "react";
import { Link } from "react-router";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

function SettingsContent() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");

  // Settings state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    preferences: {
      pomodoroLength: user?.preferences?.pomodoroLength || 25,
      shortBreakLength: user?.preferences?.shortBreakLength || 5,
      longBreakLength: user?.preferences?.longBreakLength || 15,
      dailyGoal: user?.preferences?.dailyGoal || 120,
      notifications: user?.preferences?.notifications ?? true,
      theme: user?.preferences?.theme || "dark",
    }
  });

  const updateUser = useMutation(api.users.updateUserProfile);

  const handleSaveProfile = async () => {
    try {
      await updateUser({
        name: profileForm.name,
        preferences: {
          ...user?.preferences,
          pomodoroLength: profileForm.preferences.pomodoroLength,
          shortBreakLength: profileForm.preferences.shortBreakLength,
          longBreakLength: profileForm.preferences.longBreakLength,
          dailyGoal: profileForm.preferences.dailyGoal,
          notifications: profileForm.preferences.notifications,
          theme: profileForm.preferences.theme,
        }
      });
      toast("Settings saved successfully!");
    } catch (error) {
      toast("Failed to save settings");
    }
  };

  const handleSavePreferences = async () => {
    try {
      await updateUser({
        preferences: {
          ...user?.preferences,
          pomodoroLength: profileForm.preferences.pomodoroLength,
          shortBreakLength: profileForm.preferences.shortBreakLength,
          longBreakLength: profileForm.preferences.longBreakLength,
          dailyGoal: profileForm.preferences.dailyGoal,
          notifications: profileForm.preferences.notifications,
          theme: profileForm.preferences.theme,
        }
      });
      toast("Preferences saved successfully!");
    } catch (error) {
      toast("Failed to save preferences");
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
            <p className="text-gray-200 text-sm sm:text-base">Customize your Prodflix experience</p>
          </div>

          {/* Settings Sections - Mobile Responsive */}
          <div className="space-y-6 sm:space-y-8">
            {/* Profile Settings */}
            <Card className="bg-gray-800 border-gray-600">
              <CardHeader className="pb-4">
                <CardTitle className="text-white text-lg sm:text-xl">Profile Settings</CardTitle>
                <CardDescription className="text-gray-200">Update your personal information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                <div>
                  <Label htmlFor="name" className="text-white text-sm font-medium mb-2 block">Display Name</Label>
                  <Input
                    id="name"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                    placeholder="Your name"
                    className="bg-gray-700 border-gray-500 text-white placeholder-gray-300 focus:border-red-500 focus:ring-red-500 text-base h-12"
                  />
                </div>
                
                <div>
                  <Label className="text-white text-sm font-medium mb-2 block">Email</Label>
                  <Input
                    value={user?.email || ""}
                    disabled
                    className="bg-gray-600 border-gray-500 text-gray-300 text-base h-12"
                  />
                  <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
                </div>

                <Button 
                  onClick={handleSaveProfile}
                  className="bg-red-600 hover:bg-red-700 text-white w-full sm:w-auto h-12 font-medium"
                >
                  Save Profile
                </Button>
              </CardContent>
            </Card>

            {/* Focus Preferences */}
            <Card className="bg-gray-800 border-gray-600">
              <CardHeader className="pb-4">
                <CardTitle className="text-white text-lg sm:text-xl">Focus Preferences</CardTitle>
                <CardDescription className="text-gray-200">Customize your focus session settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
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

                <div className="flex items-center justify-between py-2">
                  <div>
                    <Label className="text-white text-sm font-medium">Notifications</Label>
                    <p className="text-xs text-gray-300 mt-1">Receive break and session reminders</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferencesForm.notifications}
                    onChange={(e) => setPreferencesForm({...preferencesForm, notifications: e.target.checked})}
                    className="w-5 h-5 text-red-600 bg-gray-700 border-gray-500 rounded focus:ring-red-500"
                  />
                </div>

                <Button 
                  onClick={handleSavePreferences}
                  className="bg-red-600 hover:bg-red-700 text-white w-full sm:w-auto h-12 font-medium"
                >
                  Save Preferences
                </Button>
              </CardContent>
            </Card>

            {/* Account Actions */}
            <Card className="bg-gray-800 border-gray-600">
              <CardHeader className="pb-4">
                <CardTitle className="text-white text-lg sm:text-xl">Account</CardTitle>
                <CardDescription className="text-gray-200">Manage your account settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-gray-700 rounded-lg">
                  <div>
                    <h4 className="text-white font-medium mb-1">Sign Out</h4>
                    <p className="text-sm text-gray-300">Sign out of your Prodflix account</p>
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={() => signOut()}
                    className="mt-3 sm:mt-0 border-gray-500 text-white hover:bg-gray-600 w-full sm:w-auto h-10"
                  >
                    Sign Out
                  </Button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-red-900/20 rounded-lg border border-red-800/50">
                  <div>
                    <h4 className="text-red-300 font-medium mb-1">Danger Zone</h4>
                    <p className="text-sm text-red-200">Permanently delete your account and all data</p>
                  </div>
                  <Button 
                    variant="destructive" 
                    className="mt-3 sm:mt-0 w-full sm:w-auto h-10"
                  >
                    Delete Account
                  </Button>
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