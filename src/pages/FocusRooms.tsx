import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Clock, 
  Play, 
  Pause, 
  UserPlus, 
  Settings,
  LogOut,
  Trash2,
  Globe,
  Lock,
  Coffee,
  Brain,
  Target,
  Zap,
  Heart,
  Smile
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserButton } from "@/components/auth/UserButton";
import { useState } from "react";
import { Link } from "react-router";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

function FocusRoomsContent() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [timeInvested, setTimeInvested] = useState<number>(0);
  const [handoffNotes, setHandoffNotes] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [roomForm, setRoomForm] = useState({
    name: "",
    description: "",
    sessionType: "pomodoro" as "pomodoro" | "deep_work" | "break" | "custom",
    sessionDuration: 25,
    maxParticipants: 10,
    isPublic: true
  });

  const publicRooms = useQuery(api.focusRooms.getPublicRooms);
  const userRooms = useQuery(api.focusRooms.getUserRooms);
  const userTasks = useQuery(api.tasks.getUserTasks, {});
  const sharedTasks = useQuery(api.taskHandoff.getSharedTasks);
  
  const createRoom = useMutation(api.focusRooms.createRoom);
  const joinRoom = useMutation(api.focusRooms.joinRoom);
  const leaveRoom = useMutation(api.focusRooms.leaveRoom);
  const donateTask = useMutation(api.taskHandoff.donateTask);
  const claimTask = useMutation(api.taskHandoff.claimTask);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createRoom({
        name: roomForm.name,
        description: roomForm.description,
        sessionType: roomForm.sessionType,
        sessionDuration: roomForm.sessionDuration,
        maxParticipants: roomForm.maxParticipants,
        isPublic: roomForm.isPublic
      });
      toast.success("Focus room created successfully!");
      setIsCreateModalOpen(false);
      setRoomForm({
        name: "",
        description: "",
        sessionType: "pomodoro",
        sessionDuration: 25,
        maxParticipants: 10,
        isPublic: true
      });
    } catch (error) {
      toast.error("Failed to create focus room");
    }
  };

  const handleJoinRoom = async (roomId: string) => {
    try {
      await joinRoom({ roomId: roomId as any });
      toast.success("Joined focus room!");
    } catch (error) {
      toast.error("Failed to join room");
    }
  };

  const handleLeaveRoom = async (roomId: string) => {
    try {
      await leaveRoom({ roomId: roomId as any });
      toast.success("Left focus room");
    } catch (error) {
      toast.error("Failed to leave room");
    }
  };

  const handleDonateTask = async () => {
    if (!selectedTask) return;
    
    try {
      await donateTask({
        taskId: selectedTask._id,
        roomId: "general" as any, // You might want to select a specific room
        timeInvested,
        notes: handoffNotes
      });
      toast.success("Task donated to shared pool!");
      setSelectedTask(null);
      setTimeInvested(0);
      setHandoffNotes("");
    } catch (error) {
      toast.error("Failed to donate task");
    }
  };

  const handleClaimTask = async (sharedTaskId: string) => {
    try {
      await claimTask({ sharedTaskId: sharedTaskId as any });
      toast.success("Task claimed successfully!");
    } catch (error) {
      toast.error("Failed to claim task");
    }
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
              <Link to="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">
                Home
              </Link>
              <Link to="/my-list" className="text-muted-foreground hover:text-foreground transition-colors">
                My List
              </Link>
              <Link to="/focus-rooms" className="bg-red-600 text-white px-3 py-2 rounded-md">
                Focus Rooms
              </Link>
              <Link to="/analytics" className="text-muted-foreground hover:text-foreground transition-colors">
                Analytics
              </Link>
              <Link to="/settings" className="text-muted-foreground hover:text-foreground transition-colors">
                Settings
              </Link>
            </nav>
          </div>
          <UserButton size={8} />
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="pt-20 px-4 sm:px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto space-y-8"
        >
          {/* Header Section */}
          <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mb-8">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold mb-2">Focus Rooms</h1>
              <p className="text-muted-foreground">Join collaborative focus sessions</p>
            </div>
            
            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
              <DialogTrigger asChild>
                <Button className="bg-red-600 hover:bg-red-700 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Room
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Create Focus Room</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateRoom} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Room Name</Label>
                    <Input
                      id="name"
                      value={roomForm.name}
                      onChange={(e) => setRoomForm({...roomForm, name: e.target.value})}
                      placeholder="Enter room name..."
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={roomForm.description}
                      onChange={(e) => setRoomForm({...roomForm, description: e.target.value})}
                      placeholder="Room description..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="sessionType">Session Type</Label>
                      <Select value={roomForm.sessionType} onValueChange={(value: any) => setRoomForm({...roomForm, sessionType: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pomodoro">Pomodoro</SelectItem>
                          <SelectItem value="deep_work">Deep Work</SelectItem>
                          <SelectItem value="break">Break</SelectItem>
                          <SelectItem value="custom">Custom</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="duration">Duration (min)</Label>
                      <Input
                        id="duration"
                        type="number"
                        value={roomForm.sessionDuration}
                        onChange={(e) => setRoomForm({...roomForm, sessionDuration: parseInt(e.target.value)})}
                        min="1"
                        max="180"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3">
                    <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-red-600 hover:bg-red-700">
                      Create Room
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Public Rooms */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Public Focus Rooms</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publicRooms?.map((room) => (
                <motion.div
                  key={room._id}
                  whileHover={{ scale: 1.02 }}
                  className="bg-card rounded-xl p-6 border hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-lg">{room.name}</h3>
                    <Badge variant="secondary">{room.sessionType}</Badge>
                  </div>
                  
                  {room.description && (
                    <p className="text-muted-foreground text-sm mb-4">
                      {room.description}
                    </p>
                  )}
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{room.sessionDuration}m</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4" />
                      <span>{room.currentParticipants} participants</span>
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full bg-red-600 hover:bg-red-700"
                    onClick={() => handleJoinRoom(room._id)}
                  >
                    Join Room
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Shared Tasks Pool */}
          {sharedTasks && sharedTasks.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Shared Tasks Pool</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sharedTasks.map((sharedTask) => (
                  <motion.div
                    key={sharedTask._id}
                    whileHover={{ scale: 1.02 }}
                    className="bg-card rounded-xl p-6 border hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-lg">{sharedTask.title}</h3>
                      <Badge variant="outline">{sharedTask.priority}</Badge>
                    </div>
                    
                    {sharedTask.description && (
                      <p className="text-muted-foreground text-sm mb-4">
                        {sharedTask.description}
                      </p>
                    )}
                    
                    <div className="text-sm text-muted-foreground mb-4">
                      <p>Time invested: {sharedTask.timeInvested}m</p>
                      {sharedTask.estimatedTimeRemaining && (
                        <p>Est. remaining: {sharedTask.estimatedTimeRemaining}m</p>
                      )}
                    </div>
                    
                    {sharedTask.notes && (
                      <div className="bg-muted/50 rounded p-3 mb-4">
                        <p className="text-sm">{sharedTask.notes}</p>
                      </div>
                    )}
                    
                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700"
                      onClick={() => handleClaimTask(sharedTask._id)}
                      disabled={!sharedTask.isActive}
                    >
                      {sharedTask.isActive ? "Claim Task" : "Already Claimed"}
                    </Button>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Task Handoff Section */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Donate a Task</h2>
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="task-select">Select Task to Donate</Label>
                    <Select onValueChange={(value) => {
                      const task = userTasks?.find(t => t._id === value);
                      setSelectedTask(task);
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a task..." />
                      </SelectTrigger>
                      <SelectContent>
                        {userTasks?.map((task) => (
                          <SelectItem key={task._id} value={task._id}>
                            {task.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedTask && (
                    <>
                      <div>
                        <Label htmlFor="time-invested">Time Already Invested (minutes)</Label>
                        <Input
                          id="time-invested"
                          type="number"
                          value={timeInvested}
                          onChange={(e) => setTimeInvested(parseInt(e.target.value) || 0)}
                          min="0"
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <Label htmlFor="handoff-notes">Notes for Next Person</Label>
                        <Textarea
                          id="handoff-notes"
                          value={handoffNotes}
                          onChange={(e) => setHandoffNotes(e.target.value)}
                          placeholder="Share context, progress, or tips..."
                        />
                      </div>

                      <Button 
                        onClick={handleDonateTask}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Donate Task to Pool
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </main>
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