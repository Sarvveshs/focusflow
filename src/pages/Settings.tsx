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
  const [profileSettings, setProfileSettings] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const [focusSettings, setFocusSettings] = useState({
    pomodoroLength: user?.preferences?.pomodoroLength || 25,
    shortBreakLength: user?.preferences?.shortBreakLength || 5,
    longBreakLength: user?.preferences?.longBreakLength || 15,
    dailyGoal: user?.preferences?.dailyGoal || 120,
  });

  const [notificationSettings, setNotificationSettings] = useState({
    notifications: user?.preferences?.notifications ?? true,
    emailNotifications: true,
    pushNotifications: true,
    breakReminders: true,
    dailyReports: false,
  });

  const [appearanceSettings, setAppearanceSettings] = useState({
    theme: user?.preferences?.theme || "dark",
    soundEnabled: true,
    animations: true,
  });

  const updateUser = useMutation(api.users.updateUserProfile);

  const handleSaveProfile = async () => {
    try {
      await updateUser({
        name: profileSettings.name,
        preferences: {
          ...user?.preferences,
          pomodoroLength: focusSettings.pomodoroLength,
          shortBreakLength: focusSettings.shortBreakLength,
          longBreakLength: focusSettings.longBreakLength,
          dailyGoal: focusSettings.dailyGoal,
          notifications: notificationSettings.notifications,
          theme: appearanceSettings.theme,
        }
      });
      toast("Settings saved successfully!");
    } catch (error) {
      toast("Failed to save settings");
    }
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: <User className="w-4 h-4" /> },
    { id: "focus", label: "Focus Sessions", icon: <Clock className="w-4 h-4" /> },
    { id: "notifications", label: "Notifications", icon: <Bell className="w-4 h-4" /> },
    { id: "appearance", label: "Appearance", icon: <Palette className="w-4 h-4" /> },
    { id: "privacy", label: "Privacy", icon: <Shield className="w-4 h-4" /> },
    { id: "data", label: "Data", icon: <Database className="w-4 h-4" /> },
  ];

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
              <Link to="/analytics" className="text-gray-400 hover:text-white transition-colors">
                Analytics
              </Link>
              <Link to="/settings" className="bg-red-600 text-white px-3 py-2 rounded-md">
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
            <h1 className="text-4xl font-bold mb-2">Settings</h1>
            <p className="text-gray-400">Customize your Prodflix experience</p>
          </div>

          <div className="grid lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Card className="bg-gray-900 border-gray-800">
                <CardContent className="p-4">
                  <nav className="space-y-2">
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                          activeTab === tab.id
                            ? "bg-red-600 text-white"
                            : "text-gray-400 hover:text-white hover:bg-gray-800"
                        }`}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </nav>
                </CardContent>
              </Card>
            </div>

            {/* Main Settings Content */}
            <div className="lg:col-span-3">
              <Card className="bg-gray-900 border-gray-800">
                <CardContent className="p-6">
                  {/* Profile Settings */}
                  {activeTab === "profile" && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-semibold mb-4">Profile Information</h3>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="name">Display Name</Label>
                            <Input
                              id="name"
                              value={profileSettings.name}
                              onChange={(e) => setProfileSettings({...profileSettings, name: e.target.value})}
                              className="bg-gray-800 border-gray-700"
                            />
                          </div>
                          <div>
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                              id="email"
                              value={profileSettings.email}
                              disabled
                              className="bg-gray-800 border-gray-700 opacity-50"
                            />
                            <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                          </div>
                        </div>
                      </div>

                      <Separator className="bg-gray-700" />

                      <div>
                        <h4 className="text-lg font-medium mb-3">Account Stats</h4>
                        <div className="grid md:grid-cols-3 gap-4">
                          <div className="bg-gray-800 p-4 rounded-lg">
                            <p className="text-2xl font-bold text-blue-500">{user?.totalFocusTime || 0}m</p>
                            <p className="text-sm text-gray-400">Total Focus Time</p>
                          </div>
                          <div className="bg-gray-800 p-4 rounded-lg">
                            <p className="text-2xl font-bold text-green-500">{user?.currentStreak || 0}</p>
                            <p className="text-sm text-gray-400">Current Streak</p>
                          </div>
                          <div className="bg-gray-800 p-4 rounded-lg">
                            <p className="text-2xl font-bold text-purple-500">{user?.level || 1}</p>
                            <p className="text-sm text-gray-400">Level</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Focus Settings */}
                  {activeTab === "focus" && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-semibold mb-4">Focus Session Settings</h3>
                        <div className="space-y-6">
                          <div>
                            <Label>Pomodoro Length: {focusSettings.pomodoroLength} minutes</Label>
                            <Slider
                              value={[focusSettings.pomodoroLength]}
                              onValueChange={(value) => setFocusSettings({...focusSettings, pomodoroLength: value[0]})}
                              max={60}
                              min={15}
                              step={5}
                              className="mt-2"
                            />
                          </div>
                          <div>
                            <Label>Short Break Length: {focusSettings.shortBreakLength} minutes</Label>
                            <Slider
                              value={[focusSettings.shortBreakLength]}
                              onValueChange={(value) => setFocusSettings({...focusSettings, shortBreakLength: value[0]})}
                              max={15}
                              min={3}
                              step={1}
                              className="mt-2"
                            />
                          </div>
                          <div>
                            <Label>Long Break Length: {focusSettings.longBreakLength} minutes</Label>
                            <Slider
                              value={[focusSettings.longBreakLength]}
                              onValueChange={(value) => setFocusSettings({...focusSettings, longBreakLength: value[0]})}
                              max={30}
                              min={10}
                              step={5}
                              className="mt-2"
                            />
                          </div>
                          <div>
                            <Label>Daily Focus Goal: {focusSettings.dailyGoal} minutes</Label>
                            <Slider
                              value={[focusSettings.dailyGoal]}
                              onValueChange={(value) => setFocusSettings({...focusSettings, dailyGoal: value[0]})}
                              max={480}
                              min={30}
                              step={30}
                              className="mt-2"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Notification Settings */}
                  {activeTab === "notifications" && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-semibold mb-4">Notification Preferences</h3>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Bell className="w-5 h-5" />
                              <div>
                                <p className="font-medium">Enable Notifications</p>
                                <p className="text-sm text-gray-400">Receive all notifications</p>
                              </div>
                            </div>
                            <Switch
                              checked={notificationSettings.notifications}
                              onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, notifications: checked})}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Mail className="w-5 h-5" />
                              <div>
                                <p className="font-medium">Email Notifications</p>
                                <p className="text-sm text-gray-400">Daily summaries and updates</p>
                              </div>
                            </div>
                            <Switch
                              checked={notificationSettings.emailNotifications}
                              onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, emailNotifications: checked})}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Smartphone className="w-5 h-5" />
                              <div>
                                <p className="font-medium">Push Notifications</p>
                                <p className="text-sm text-gray-400">Browser notifications</p>
                              </div>
                            </div>
                            <Switch
                              checked={notificationSettings.pushNotifications}
                              onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, pushNotifications: checked})}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Clock className="w-5 h-5" />
                              <div>
                                <p className="font-medium">Break Reminders</p>
                                <p className="text-sm text-gray-400">Remind me to take breaks</p>
                              </div>
                            </div>
                            <Switch
                              checked={notificationSettings.breakReminders}
                              onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, breakReminders: checked})}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Appearance Settings */}
                  {activeTab === "appearance" && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-semibold mb-4">Appearance & Theme</h3>
                        <div className="space-y-4">
                          <div>
                            <Label>Theme</Label>
                            <Select value={appearanceSettings.theme} onValueChange={(value) => setAppearanceSettings({...appearanceSettings, theme: value})}>
                              <SelectTrigger className="bg-gray-800 border-gray-700 mt-2">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="dark">Dark</SelectItem>
                                <SelectItem value="light">Light</SelectItem>
                                <SelectItem value="auto">Auto</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Volume2 className="w-5 h-5" />
                              <div>
                                <p className="font-medium">Sound Effects</p>
                                <p className="text-sm text-gray-400">Play sounds for notifications</p>
                              </div>
                            </div>
                            <Switch
                              checked={appearanceSettings.soundEnabled}
                              onCheckedChange={(checked) => setAppearanceSettings({...appearanceSettings, soundEnabled: checked})}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Target className="w-5 h-5" />
                              <div>
                                <p className="font-medium">Animations</p>
                                <p className="text-sm text-gray-400">Enable UI animations</p>
                              </div>
                            </div>
                            <Switch
                              checked={appearanceSettings.animations}
                              onCheckedChange={(checked) => setAppearanceSettings({...appearanceSettings, animations: checked})}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Privacy Settings */}
                  {activeTab === "privacy" && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-semibold mb-4">Privacy & Security</h3>
                        <div className="space-y-4">
                          <div className="bg-gray-800 p-4 rounded-lg">
                            <h4 className="font-medium mb-2">Account Security</h4>
                            <p className="text-sm text-gray-400 mb-3">
                              Your account is secured with email OTP authentication.
                            </p>
                            <Button variant="outline" size="sm">
                              Change Password
                            </Button>
                          </div>
                          <div className="bg-gray-800 p-4 rounded-lg">
                            <h4 className="font-medium mb-2">Data Privacy</h4>
                            <p className="text-sm text-gray-400 mb-3">
                              Control how your data is used and shared.
                            </p>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-sm">Analytics tracking</span>
                                <Switch defaultChecked />
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm">Usage statistics</span>
                                <Switch defaultChecked />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Data Management */}
                  {activeTab === "data" && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-semibold mb-4">Data Management</h3>
                        <div className="space-y-4">
                          <div className="bg-gray-800 p-4 rounded-lg">
                            <h4 className="font-medium mb-2">Export Data</h4>
                            <p className="text-sm text-gray-400 mb-3">
                              Download all your productivity data.
                            </p>
                            <Button variant="outline" size="sm">
                              <Database className="w-4 h-4 mr-2" />
                              Export Data
                            </Button>
                          </div>
                          <div className="bg-red-900/20 border border-red-800 p-4 rounded-lg">
                            <h4 className="font-medium mb-2 text-red-400">Danger Zone</h4>
                            <p className="text-sm text-gray-400 mb-3">
                              Permanently delete your account and all associated data.
                            </p>
                            <Button variant="destructive" size="sm">
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete Account
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Save Button */}
                  <div className="flex justify-end pt-6 border-t border-gray-700">
                    <Button onClick={handleSaveProfile} className="bg-red-600 hover:bg-red-700">
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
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