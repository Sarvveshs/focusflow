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

  // Navigation items with admin access
  const navigationItems = [
    { label: "Home", path: "/dashboard" },
    { label: "My List", path: "/my-list" },
    { label: "Focus Rooms", path: "/focus-rooms" },
    { label: "Analytics", path: "/analytics" },
    { label: "Settings", path: "/settings", active: true },
    ...(user?.role === "admin" ? [{ label: "Admin", path: "/admin" }] : []),
  ];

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
    <div className="min-h-screen bg-background text-foreground">
      {/* Mobile-Optimized Header - Match Focus Rooms Style */}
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

      {/* Main Content - Mobile Optimized */}
      <main className="pt-24 px-4 sm:px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto space-y-8"
        >
          {/* Header Section */}
          <div className="mb-8">
            <h1 className="text-3xl sm:text-5xl font-bold mb-3">Settings</h1>
            <p className="text-muted-foreground text-lg">Manage your account and preferences</p>
          </div>

          {/* Settings Sections */}
          <div className="space-y-6 sm:space-y-8">
            {/* Profile Settings */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground text-lg sm:text-xl font-bold">Profile Settings</CardTitle>
                <CardDescription className="text-muted-foreground">Update your personal information</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <form onSubmit={handleUpdateProfile} className="space-y-4 sm:space-y-6">
                  <div>
                    <Label htmlFor="name" className="text-foreground text-sm font-medium mb-2 block">
                      Display Name
                    </Label>
                    <Input
                      id="name"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                      placeholder="Enter your name"
                      className="bg-input border-border text-foreground placeholder-muted-foreground focus:border-ring focus:ring-ring text-base h-12"
                    />
                  </div>
                  
                  <Button 
                    type="submit"
                    className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground h-12 font-medium"
                  >
                    Update Profile
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Focus Preferences */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground text-lg sm:text-xl font-bold">Focus Preferences</CardTitle>
                <CardDescription className="text-muted-foreground">Customize your focus session settings</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <Label htmlFor="pomodoroLength" className="text-foreground text-sm font-medium mb-2 block">
                      Pomodoro Length (minutes)
                    </Label>
                    <Input
                      id="pomodoroLength"
                      type="number"
                      value={preferencesForm.pomodoroLength}
                      onChange={(e) => setPreferencesForm({...preferencesForm, pomodoroLength: parseInt(e.target.value)})}
                      className="bg-input border-border text-foreground focus:border-ring focus:ring-ring text-base h-12"
                    />
                  </div>

                  <div>
                    <Label htmlFor="shortBreakLength" className="text-foreground text-sm font-medium mb-2 block">
                      Short Break (minutes)
                    </Label>
                    <Input
                      id="shortBreakLength"
                      type="number"
                      value={preferencesForm.shortBreakLength}
                      onChange={(e) => setPreferencesForm({...preferencesForm, shortBreakLength: parseInt(e.target.value)})}
                      className="bg-input border-border text-foreground focus:border-ring focus:ring-ring text-base h-12"
                    />
                  </div>

                  <div>
                    <Label htmlFor="longBreakLength" className="text-foreground text-sm font-medium mb-2 block">
                      Long Break (minutes)
                    </Label>
                    <Input
                      id="longBreakLength"
                      type="number"
                      value={preferencesForm.longBreakLength}
                      onChange={(e) => setPreferencesForm({...preferencesForm, longBreakLength: parseInt(e.target.value)})}
                      className="bg-input border-border text-foreground focus:border-ring focus:ring-ring text-base h-12"
                    />
                  </div>

                  <div>
                    <Label htmlFor="dailyGoal" className="text-foreground text-sm font-medium mb-2 block">
                      Daily Goal (minutes)
                    </Label>
                    <Input
                      id="dailyGoal"
                      type="number"
                      value={preferencesForm.dailyGoal}
                      onChange={(e) => setPreferencesForm({...preferencesForm, dailyGoal: parseInt(e.target.value)})}
                      className="bg-input border-border text-foreground focus:border-ring focus:ring-ring text-base h-12"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="notifications" className="text-foreground text-sm font-medium">
                      Enable Notifications
                    </Label>
                    <p className="text-muted-foreground text-xs mt-1">Get reminders for breaks and sessions</p>
                  </div>
                  <Switch
                    id="notifications"
                    checked={preferencesForm.notifications}
                    onCheckedChange={(checked: boolean) => setPreferencesForm({...preferencesForm, notifications: checked})}
                  />
                </div>

                <Button 
                  onClick={handleUpdatePreferences}
                  className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground h-12 font-medium"
                >
                  Save Preferences
                </Button>
              </CardContent>
            </Card>

            {/* Account Actions */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground text-lg sm:text-xl font-bold">Account</CardTitle>
                <CardDescription className="text-muted-foreground">Manage your account settings</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                    <div>
                      <h3 className="text-foreground font-medium">Sign Out</h3>
                      <p className="text-muted-foreground text-sm">Sign out of your account</p>
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        signOut();
                        toast.success("Signed out successfully");
                      }}
                      className="w-full sm:w-auto border-border text-foreground hover:bg-muted h-12"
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