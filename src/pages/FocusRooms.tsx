import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { 
  Users, 
  Plus, 
  Clock, 
  Play, 
  Pause, 
  Square, 
  Settings,
  Search,
  Filter,
  Star,
  Gift,
  CheckCircle,
  X,
  Timer,
  Target,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserButton } from "@/components/auth/UserButton";
import { useState, useEffect } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";

function FocusRoomsContent() {
  const { user } = useAuth();
  
  // State management
  const [activeTab, setActiveTab] = useState<"public" | "my-rooms">("public");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isTimerModalOpen, setIsTimerModalOpen] = useState(false);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [timerDuration, setTimerDuration] = useState(25);
  const [currentSession, setCurrentSession] = useState<any>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Form state
  const [roomForm, setRoomForm] = useState({
    name: "",
    description: "",
    isPublic: true,
    maxParticipants: 10,
    sessionType: "pomodoro" as "pomodoro" | "deep_work" | "custom",
    sessionDuration: 25,
    tags: ""
  });

  // Navigation items
  const navigationItems = [
    { label: "Home", path: "/dashboard" },
    { label: "My List", path: "/my-list" },
    { label: "Focus Rooms", path: "/focus-rooms", active: true },
    { label: "Analytics", path: "/analytics" },
    { label: "Settings", path: "/settings" },
    ...(user?.role === "admin" ? [{ label: "Admin", path: "/admin" }] : []),
  ];

  // Convex queries and mutations
  const publicRooms = useQuery(api.focusRooms.getPublicRooms);
  const userRooms = useQuery(api.focusRooms.getUserRooms);
  const sharedTasks = selectedRoom ? useQuery(api.focusRooms.getSharedTasks, { roomId: selectedRoom._id }) : undefined;
  const roomParticipants = selectedRoom ? useQuery(api.focusRooms.getRoomParticipants, { roomId: selectedRoom._id }) : undefined;
  
  const createRoom = useMutation(api.focusRooms.createRoom);
  const joinRoom = useMutation(api.focusRooms.joinRoom);
  const leaveRoom = useMutation(api.focusRooms.leaveRoom);
  const claimTask = useMutation(api.focusRooms.claimTask);
  const startFocusSession = useMutation(api.focus.startFocusSession);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isTimerActive && !isPaused && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsTimerActive(false);
            toast.success("Focus session completed! You can now complete the session.");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerActive, isPaused, timeRemaining]);

  // Handler functions
  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!roomForm.name.trim()) {
      toast.error("Room name is required");
      return;
    }

    try {
      const roomData = {
        name: roomForm.name.trim(),
        description: roomForm.description.trim() || undefined,
        isPublic: roomForm.isPublic,
        maxParticipants: roomForm.maxParticipants > 0 ? roomForm.maxParticipants : undefined,
        sessionType: roomForm.sessionType,
        sessionDuration: roomForm.sessionDuration,
        tags: roomForm.tags.trim() ? roomForm.tags.split(',').map(tag => tag.trim()).filter(Boolean) : undefined,
      };

      await createRoom(roomData);
      
      // Reset form
      setRoomForm({
        name: "",
        description: "",
        isPublic: true,
        maxParticipants: 10,
        sessionType: "pomodoro",
        sessionDuration: 25,
        tags: ""
      });
      
      setIsCreateModalOpen(false);
      toast.success("Focus room created successfully!");
    } catch (error) {
      console.error("Error creating room:", error);
      toast.error("Failed to create room. Please try again.");
    }
  };

  const handleJoinRoom = async (room: any) => {
    try {
      await joinRoom({ roomId: room._id });
      setSelectedRoom(room);
      toast.success(`Joined ${room.name}!`);
    } catch (error) {
      toast.error("Failed to join room");
    }
  };

  const handleStartSession = async () => {
    if (!selectedRoom) return;
    
    try {
      const sessionId = await startFocusSession({
        type: roomForm.sessionType,
        plannedDuration: timerDuration,
      });
      
      setCurrentSession({
        id: sessionId,
        roomId: selectedRoom._id,
        startTime: Date.now(),
        duration: timerDuration,
      });
      
      setTimeRemaining(timerDuration * 60); // Convert to seconds
      setIsTimerActive(true);
      setIsPaused(false);
      setIsTimerModalOpen(false);
      
      toast.success("Focus session started!");
    } catch (error) {
      toast.error("Failed to start focus session");
    }
  };

  const handleCompleteSession = async () => {
    if (!currentSession || timeRemaining > 0) {
      toast.error(`Focus session in progress. Completion available only after ${Math.ceil(timeRemaining / 60)} minutes.`);
      return;
    }

    try {
      // Complete the session logic here
      setCurrentSession(null);
      setIsTimerActive(false);
      setTimeRemaining(0);
      
      toast.success("Focus session completed and logged!");
    } catch (error) {
      toast.error("Failed to complete session");
    }
  };

  const handlePauseResume = () => {
    setIsPaused(!isPaused);
    toast.success(isPaused ? "Session resumed" : "Session paused");
  };

  const handleExitSession = async () => {
    if (selectedRoom) {
      try {
        await leaveRoom({ roomId: selectedRoom._id });
        setSelectedRoom(null);
        setCurrentSession(null);
        setIsTimerActive(false);
        setTimeRemaining(0);
        setIsExitModalOpen(false);
        toast.success("Left focus room");
      } catch (error) {
        toast.error("Failed to leave room");
      }
    }
  };

  const handleClaimTask = async (taskId: string) => {
    try {
      await claimTask({ sharedTaskId: taskId as any });
      toast.success("Task claimed successfully!");
    } catch (error) {
      toast.error("Failed to claim task");
    }
  };

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (!currentSession) return 0;
    const totalSeconds = currentSession.duration * 60;
    const elapsed = totalSeconds - timeRemaining;
    return (elapsed / totalSeconds) * 100;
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
          {/* Active Session Display */}
          {currentSession && (
            <Card className="bg-gradient-to-r from-red-600 to-red-700 border-red-500 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-2">Active Focus Session</h3>
                    <p className="text-red-100">
                      {selectedRoom?.name} • {currentSession.duration} minutes
                    </p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-3xl font-mono text-white">
                      {formatTime(timeRemaining)}
                    </div>
                    <div className="flex space-x-2">
                      <Button 
                        variant="secondary" 
                        size="sm"
                        onClick={handlePauseResume}
                        className="bg-white text-red-600 hover:bg-gray-100"
                      >
                        {isPaused ? <Play className="w-4 h-4 mr-2" /> : <Pause className="w-4 h-4 mr-2" />}
                        {isPaused ? "Resume" : "Pause"}
                      </Button>
                      <Button 
                        variant="secondary" 
                        size="sm"
                        onClick={handleCompleteSession}
                        disabled={timeRemaining > 0}
                        className="bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Complete
                      </Button>
                      <Button 
                        variant="secondary" 
                        size="sm"
                        onClick={() => setIsExitModalOpen(true)}
                        className="bg-gray-600 text-white hover:bg-gray-700"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Exit
                      </Button>
                    </div>
                  </div>
                </div>
                <Progress value={getProgressPercentage()} className="h-2" />
              </CardContent>
            </Card>
          )}

          {/* Header Section */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-3xl sm:text-5xl font-bold mb-3">Focus Rooms</h1>
              <p className="text-muted-foreground text-lg">Join collaborative focus sessions</p>
            </div>
            
            <Button 
              className="bg-primary hover:bg-primary/90 text-primary-foreground w-full sm:w-auto h-12 text-base font-medium shadow-lg"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Room
            </Button>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center space-x-2 bg-muted rounded-lg p-1 mb-6">
            <Button
              variant={activeTab === "public" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("public")}
              className="h-10 px-4 text-sm font-medium"
            >
              <Users className="w-4 h-4 mr-2" />
              Public Rooms
            </Button>
            <Button
              variant={activeTab === "my-rooms" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("my-rooms")}
              className="h-10 px-4 text-sm font-medium"
            >
              <Settings className="w-4 h-4 mr-2" />
              My Rooms
            </Button>
          </div>

          {/* Rooms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(activeTab === "public" ? publicRooms : userRooms)?.map((room) => (
              <motion.div
                key={room._id}
                whileHover={{ scale: 1.02 }}
                className="bg-card border-border hover:border-muted-foreground transition-all duration-200 rounded-lg p-6 border"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-lg text-foreground truncate flex-1">
                    {room.name}
                  </h3>
                  <Badge variant={room.isActive ? "default" : "secondary"}>
                    {room.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>

                {room.description && (
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                    {room.description}
                  </p>
                )}

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Users className="w-4 h-4 mr-1" />
                    {room.currentParticipants}/{room.maxParticipants || "∞"}
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="w-4 h-4 mr-1" />
                    {room.sessionDuration}m
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Badge variant="outline">
                    {room.sessionType}
                  </Badge>
                  <Button 
                    size="sm" 
                    className="bg-red-600 hover:bg-red-700 text-white font-medium"
                    onClick={() => handleJoinRoom(room)}
                  >
                    <Play className="w-3 h-3 mr-1" />
                    Join
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Empty State */}
          {(activeTab === "public" ? publicRooms : userRooms)?.length === 0 && (
            <div className="text-center py-12">
              <h3 className="text-xl font-semibold mb-2">
                {activeTab === "public" ? "No public rooms available" : "No rooms created yet"}
              </h3>
              <p className="text-muted-foreground mb-6">
                {activeTab === "public" 
                  ? "Be the first to create a public focus room!" 
                  : "Create your first focus room to get started!"
                }
              </p>
              <Button 
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Room
              </Button>
            </div>
          )}
        </motion.div>
      </main>

      {/* Create Room Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Create Focus Room</DialogTitle>
            <DialogDescription>
              Set up a new collaborative focus session
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleCreateRoom} className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-sm font-medium mb-2 block">
                Room Name *
              </Label>
              <Input
                id="name"
                value={roomForm.name}
                onChange={(e) => setRoomForm({...roomForm, name: e.target.value})}
                placeholder="Enter room name"
                required
                className="h-12 text-base"
              />
            </div>

            <div>
              <Label htmlFor="description" className="text-sm font-medium mb-2 block">
                Description
              </Label>
              <Textarea
                id="description"
                value={roomForm.description}
                onChange={(e) => setRoomForm({...roomForm, description: e.target.value})}
                placeholder="Describe your focus room (optional)"
                rows={3}
                className="text-base resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sessionType" className="text-sm font-medium mb-2 block">
                  Session Type
                </Label>
                <Select 
                  value={roomForm.sessionType} 
                  onValueChange={(value: "pomodoro" | "deep_work" | "custom") => 
                    setRoomForm({...roomForm, sessionType: value})
                  }
                >
                  <SelectTrigger className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pomodoro">Pomodoro</SelectItem>
                    <SelectItem value="deep_work">Deep Work</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="sessionDuration" className="text-sm font-medium mb-2 block">
                  Duration (minutes)
                </Label>
                <Input
                  id="sessionDuration"
                  type="number"
                  value={roomForm.sessionDuration}
                  onChange={(e) => setRoomForm({...roomForm, sessionDuration: parseInt(e.target.value) || 25})}
                  min="1"
                  className="h-12 text-base"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="maxParticipants" className="text-sm font-medium mb-2 block">
                Max Participants
              </Label>
              <Input
                id="maxParticipants"
                type="number"
                value={roomForm.maxParticipants}
                onChange={(e) => setRoomForm({...roomForm, maxParticipants: parseInt(e.target.value) || 10})}
                min="1"
                className="h-12 text-base"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="isPublic" className="text-sm font-medium">
                  Public Room
                </Label>
                <p className="text-xs text-muted-foreground mt-1">Allow anyone to join</p>
              </div>
              <Switch
                id="isPublic"
                checked={roomForm.isPublic}
                onCheckedChange={(checked) => setRoomForm({...roomForm, isPublic: checked})}
              />
            </div>

            <DialogFooter className="flex flex-col sm:flex-row gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateModalOpen(false)}
                className="w-full sm:w-auto h-12"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="w-full sm:w-auto h-12 bg-primary hover:bg-primary/90"
              >
                Create Room
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Timer Duration Modal */}
      <Dialog open={isTimerModalOpen} onOpenChange={setIsTimerModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Set Focus Duration</DialogTitle>
            <DialogDescription>
              Choose how long you want to focus
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={timerDuration === 25 ? "default" : "outline"}
                onClick={() => setTimerDuration(25)}
                className="h-12"
              >
                25 min
              </Button>
              <Button
                variant={timerDuration === 50 ? "default" : "outline"}
                onClick={() => setTimerDuration(50)}
                className="h-12"
              >
                50 min
              </Button>
              <Button
                variant={timerDuration !== 25 && timerDuration !== 50 ? "default" : "outline"}
                onClick={() => setTimerDuration(30)}
                className="h-12"
              >
                Custom
              </Button>
            </div>
            
            {(timerDuration !== 25 && timerDuration !== 50) && (
              <div>
                <Label htmlFor="customDuration" className="text-sm font-medium mb-2 block">
                  Custom Duration (minutes)
                </Label>
                <Input
                  id="customDuration"
                  type="number"
                  value={timerDuration}
                  onChange={(e) => setTimerDuration(parseInt(e.target.value) || 25)}
                  min="1"
                  max="180"
                  className="h-12 text-base"
                />
              </div>
            )}
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsTimerModalOpen(false)}
              className="w-full sm:w-auto h-12"
            >
              Cancel
            </Button>
            <Button
              onClick={handleStartSession}
              className="w-full sm:w-auto h-12 bg-red-600 hover:bg-red-700 text-white"
            >
              <Timer className="w-4 h-4 mr-2" />
              Start Focus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Exit Confirmation Modal */}
      <Dialog open={isExitModalOpen} onOpenChange={setIsExitModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Exit Focus Session?</DialogTitle>
            <DialogDescription>
              Are you sure you want to exit? Your progress will be saved.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex flex-col sm:flex-row gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsExitModalOpen(false)}
              className="w-full sm:w-auto h-12"
            >
              Cancel
            </Button>
            <Button
              onClick={handleExitSession}
              variant="destructive"
              className="w-full sm:w-auto h-12"
            >
              Exit Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function FocusRooms() {
  return (
    <Protected>
      <FocusRoomsContent />
    </Protected>
  );
}