import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { 
  Plus, 
  Search, 
  Users,
  Clock,
  Star,
  Settings,
  TrendingUp,
  Play,
  Pause,
  Square,
  Timer,
  UserPlus,
  LogOut,
  Trash2,
  CheckCircle,
  AlertCircle,
  UserX
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { UserButton } from "@/components/auth/UserButton";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function FocusRoomsContent() {
  const { user } = useAuth();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [timerDuration, setTimerDuration] = useState(25);
  const [showTimerModal, setShowTimerModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  // Always call hooks at the top level
  const publicRooms = useQuery(api.focusRooms.getPublicRooms);
  const userRooms = useQuery(api.focusRooms.getUserRooms);
  const sharedTasks = useQuery(api.focusRooms.getSharedTasks, 
    selectedRoom ? { roomId: selectedRoom._id } : "skip"
  );
  const roomParticipants = useQuery(api.focusRooms.getRoomParticipants,
    selectedRoom ? { roomId: selectedRoom._id } : "skip"
  );

  // Mutations
  const createRoom = useMutation(api.focusRooms.createRoom);
  const joinRoom = useMutation(api.focusRooms.joinRoom);
  const leaveRoom = useMutation(api.focusRooms.leaveRoom);
  const claimTask = useMutation(api.focusRooms.claimTask);
  const startFocusSession = useMutation(api.focus.startFocusSession);

  const [roomForm, setRoomForm] = useState({
    name: "",
    description: "",
    isPublic: true,
    maxParticipants: 10,
    sessionType: "pomodoro" as "pomodoro" | "deep_work" | "custom",
    sessionDuration: 25,
    tags: [] as string[]
  });

  const navigationItems = [
    { label: "Home", path: "/dashboard" },
    { label: "My List", path: "/my-list" },
    { label: "Focus Rooms", path: "/focus-rooms", active: true },
    { label: "Analytics", path: "/analytics" },
    { label: "Gamification", path: "/gamification" },
    { label: "Settings", path: "/settings" },
    ...(user?.role === "admin" ? [{ label: "Admin", path: "/admin" }] : []),
  ];

  const handleCreateRoom = async () => {
    try {
      const roomId = await createRoom(roomForm);
      toast.success("Room created successfully!");
      setIsCreateModalOpen(false);
      setRoomForm({
        name: "",
        description: "",
        isPublic: true,
        maxParticipants: 10,
        sessionType: "pomodoro",
        sessionDuration: 25,
        tags: []
      });
    } catch (error) {
      toast.error("Failed to create room");
    }
  };

  const handleJoinRoom = async (roomId: Id<"focusRooms">) => {
    try {
      await joinRoom({ roomId });
      toast.success("Joined room successfully!");
      // Find and set the selected room
      const room = publicRooms?.find(r => r._id === roomId) || userRooms?.find(r => r._id === roomId);
      if (room) {
        setSelectedRoom(room);
      }
    } catch (error) {
      toast.error("Failed to join room");
    }
  };

  const handleLeaveRoom = async () => {
    if (!selectedRoom) return;
    try {
      await leaveRoom({ roomId: selectedRoom._id });
      toast.success("Left room successfully! Room remains active for other users.");
      setSelectedRoom(null);
      setShowExitModal(false);
    } catch (error) {
      toast.error("Failed to leave room");
    }
  };

  const handleStartSession = async () => {
    try {
      await startFocusSession({
        type: "pomodoro",
        plannedDuration: timerDuration,
      });
      toast.success("Focus session started!");
      setShowTimerModal(false);
    } catch (error) {
      toast.error("Failed to start session");
    }
  };

  const handleClaimTask = async (taskId: Id<"sharedTasks">) => {
    try {
      await claimTask({ sharedTaskId: taskId });
      toast.success("Task claimed successfully!");
    } catch (error) {
      toast.error("Failed to claim task");
    }
  };

  const handleQuickFocus = () => {
    setTimerDuration(25);
    setShowTimerModal(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Mobile-Optimized Header */}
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
            <Button 
              onClick={handleQuickFocus}
              className="bg-red-600 hover:bg-red-700 text-white font-medium"
            >
              <Play className="w-4 h-4 mr-2" />
              Quick Focus
            </Button>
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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-5xl font-bold mb-3">Focus Rooms</h1>
              <p className="text-muted-foreground text-lg">Join collaborative focus sessions</p>
            </div>
            <Button 
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-red-600 hover:bg-red-700 text-white font-medium h-12"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Room
            </Button>
          </div>

          {/* Current Room Section */}
          {selectedRoom && (
            <Card className="bg-gradient-to-r from-red-600 to-red-700 border-red-500 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-white">{selectedRoom.name}</h3>
                    <p className="text-red-100">{selectedRoom.description}</p>
                  </div>
                  <Button 
                    variant="secondary"
                    onClick={() => setShowExitModal(true)}
                    className="bg-white text-red-600 hover:bg-gray-100"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Exit Room
                  </Button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-white">
                  <div>
                    <p className="text-red-200 text-sm">Participants</p>
                    <p className="text-lg font-semibold">{selectedRoom.currentParticipants}</p>
                  </div>
                  <div>
                    <p className="text-red-200 text-sm">Session Type</p>
                    <p className="text-lg font-semibold capitalize">{selectedRoom.sessionType}</p>
                  </div>
                  <div>
                    <p className="text-red-200 text-sm">Duration</p>
                    <p className="text-lg font-semibold">{selectedRoom.sessionDuration}m</p>
                  </div>
                  <div>
                    <p className="text-red-200 text-sm">Status</p>
                    <p className="text-lg font-semibold">Active</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Public Rooms */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Public Rooms</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publicRooms?.map((room) => (
                <motion.div
                  key={room._id}
                  whileHover={{ scale: 1.02 }}
                  className="bg-card rounded-xl p-6 border hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg mb-2">{room.name}</h3>
                      <p className="text-muted-foreground text-sm mb-3">{room.description}</p>
                    </div>
                    <Badge variant="outline" className="ml-2">
                      {room.currentParticipants}/{room.maxParticipants || "∞"}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <span className="flex items-center">
                      <Timer className="w-4 h-4 mr-1" />
                      {room.sessionDuration}m
                    </span>
                    <span className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      {room.sessionType}
                    </span>
                  </div>
                  
                  <Button 
                    onClick={() => handleJoinRoom(room._id)}
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                    disabled={!!(room.maxParticipants && room.currentParticipants >= room.maxParticipants)}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Join Room
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Shared Tasks */}
          {selectedRoom && sharedTasks && sharedTasks.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Available Tasks</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sharedTasks.map((task) => (
                  <Card key={task._id} className="hover:shadow-md transition-all">
                    <CardContent className="p-6">
                      <h3 className="font-semibold mb-2">{task.title}</h3>
                      <p className="text-muted-foreground text-sm mb-4">{task.description}</p>
                      
                      <div className="flex items-center justify-between mb-4">
                        <Badge variant="outline">{task.priority}</Badge>
                        <span className="text-sm text-muted-foreground">
                          {task.timeInvested}m invested
                        </span>
                      </div>
                      
                      <Button 
                        onClick={() => handleClaimTask(task._id)}
                        className="w-full"
                        variant="outline"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Claim Task
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </main>

      {/* Create Room Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create Focus Room</DialogTitle>
            <DialogDescription>
              Set up a new collaborative focus session
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="roomName">Room Name</Label>
              <Input
                id="roomName"
                value={roomForm.name}
                onChange={(e) => setRoomForm({...roomForm, name: e.target.value})}
                placeholder="Enter room name"
              />
            </div>
            
            <div>
              <Label htmlFor="roomDescription">Description</Label>
              <Input
                id="roomDescription"
                value={roomForm.description}
                onChange={(e) => setRoomForm({...roomForm, description: e.target.value})}
                placeholder="Brief description"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sessionType">Session Type</Label>
                <Select 
                  value={roomForm.sessionType} 
                  onValueChange={(value: any) => setRoomForm({...roomForm, sessionType: value})}
                >
                  <SelectTrigger>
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
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={roomForm.sessionDuration}
                  onChange={(e) => setRoomForm({...roomForm, sessionDuration: parseInt(e.target.value)})}
                />
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateRoom}>
              Create Room
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Timer Duration Modal */}
      <Dialog open={showTimerModal} onOpenChange={setShowTimerModal}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Set Focus Duration</DialogTitle>
            <DialogDescription>
              Choose how long you want to focus
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <Button 
                variant={timerDuration === 25 ? "default" : "outline"}
                onClick={() => setTimerDuration(25)}
              >
                25m
              </Button>
              <Button 
                variant={timerDuration === 50 ? "default" : "outline"}
                onClick={() => setTimerDuration(50)}
              >
                50m
              </Button>
              <Button 
                variant={timerDuration === 90 ? "default" : "outline"}
                onClick={() => setTimerDuration(90)}
              >
                90m
              </Button>
            </div>
            
            <div>
              <Label htmlFor="customDuration">Custom Duration (minutes)</Label>
              <Input
                id="customDuration"
                type="number"
                value={timerDuration}
                onChange={(e) => setTimerDuration(parseInt(e.target.value) || 25)}
                min="1"
                max="180"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTimerModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleStartSession}>
              Start Focus Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Exit Confirmation Modal */}
      <Dialog open={showExitModal} onOpenChange={setShowExitModal}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Leave Focus Room</DialogTitle>
            <DialogDescription>
              Are you sure you want to leave this room? The room will remain active for other participants, and your progress will be saved.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExitModal(false)}>
              Stay in Room
            </Button>
            <Button variant="secondary" onClick={handleLeaveRoom}>
              <UserX className="w-4 h-4 mr-2" />
              Leave Room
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