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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { useNavigate } from "react-router";

function FocusRoomsContent() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [timeInvested, setTimeInvested] = useState<number>(0);
  const [handoffNotes, setHandoffNotes] = useState<string>("");
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [createRoomForm, setCreateRoomForm] = useState({
    name: "",
    description: "",
    isPublic: true,
    maxParticipants: 10,
    sessionType: "pomodoro" as "pomodoro" | "deep_work" | "break" | "custom",
    sessionDuration: 25,
    tags: ""
  });

  const publicRooms = useQuery(api.focusRooms.getPublicRooms);
  const userRooms = useQuery(api.focusRooms.getUserRooms);
  const userTasks = useQuery(api.tasks.getUserTasks, {});
  const sharedTasks = useQuery(api.focusRooms.getSharedTasks, 
    selectedRoomId ? { roomId: selectedRoomId as any } : "skip"
  );
  
  const createRoom = useMutation(api.focusRooms.createRoom);
  const joinRoom = useMutation(api.focusRooms.joinRoom);
  const leaveRoom = useMutation(api.focusRooms.leaveRoom);
  const donateTask = useMutation(api.taskHandoff.donateTask);
  const claimTask = useMutation(api.focusRooms.claimTask);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createRoom({
        name: createRoomForm.name,
        description: createRoomForm.description,
        isPublic: createRoomForm.isPublic,
        maxParticipants: createRoomForm.maxParticipants,
        sessionType: createRoomForm.sessionType,
        sessionDuration: createRoomForm.sessionDuration,
        tags: createRoomForm.tags ? createRoomForm.tags.split(",").map(t => t.trim()) : undefined
      });
      
      setCreateRoomForm({
        name: "",
        description: "",
        isPublic: true,
        maxParticipants: 10,
        sessionType: "pomodoro",
        sessionDuration: 25,
        tags: ""
      });
      
      toast.success("Focus room created successfully!");
    } catch (error) {
      toast.error("Failed to create focus room");
    }
  };

  const handleJoinRoom = async (roomId: string) => {
    try {
      await joinRoom({ roomId: roomId as any });
      toast.success("Joined focus room!");
    } catch (error) {
      toast.error("Failed to join focus room");
    }
  };

  const handleLeaveRoom = async (roomId: string) => {
    try {
      await leaveRoom({ roomId: roomId as any });
      toast.success("Left focus room");
    } catch (error) {
      toast.error("Failed to leave focus room");
    }
  };

  const handleDonateTask = async () => {
    if (!selectedTask || !selectedRoomId) {
      toast.error("Please select a task and room");
      return;
    }
    
    try {
      await donateTask({
        taskId: selectedTask._id,
        roomId: selectedRoomId as any,
        timeInvested,
        notes: handoffNotes
      });
      
      setSelectedTask(null);
      setTimeInvested(0);
      setHandoffNotes("");
      toast.success("Task donated successfully!");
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
              <Link to="/focus-rooms" className="bg-red-600 text-white px-4 py-2 rounded-lg">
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
          <UserButton size={10} />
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
            <h1 className="text-3xl sm:text-5xl font-bold mb-3">Focus Rooms</h1>
            <p className="text-muted-foreground text-lg">Join collaborative focus sessions</p>
          </div>

          {/* Create Room Section */}
          <Card>
            <CardHeader>
              <CardTitle>Create New Focus Room</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateRoom} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="roomName">Room Name</Label>
                    <Input
                      id="roomName"
                      value={createRoomForm.name}
                      onChange={(e) => setCreateRoomForm({...createRoomForm, name: e.target.value})}
                      placeholder="Enter room name"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="sessionDuration">Duration (minutes)</Label>
                    <Input
                      id="sessionDuration"
                      type="number"
                      value={createRoomForm.sessionDuration}
                      onChange={(e) => setCreateRoomForm({...createRoomForm, sessionDuration: parseInt(e.target.value)})}
                      placeholder="25"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={createRoomForm.description}
                    onChange={(e) => setCreateRoomForm({...createRoomForm, description: e.target.value})}
                    placeholder="Room description..."
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="isPublic"
                    checked={createRoomForm.isPublic}
                    onCheckedChange={(checked) => setCreateRoomForm({...createRoomForm, isPublic: checked})}
                  />
                  <Label htmlFor="isPublic">Public Room</Label>
                </div>

                <Button type="submit" className="bg-red-600 hover:bg-red-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Room
                </Button>
              </form>
            </CardContent>
          </Card>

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
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-semibold text-lg">{room.name}</h3>
                    <Badge variant="secondary">{room.sessionType}</Badge>
                  </div>
                  
                  {room.description && (
                    <p className="text-muted-foreground text-sm mb-4">{room.description}</p>
                  )}
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{room.sessionDuration}m</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4" />
                      <span>{room.currentParticipants}/{room.maxParticipants || "∞"}</span>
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

          {/* User's Rooms */}
          {userRooms && userRooms.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Your Focus Rooms</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userRooms.map((room) => (
                  <motion.div
                    key={room._id}
                    whileHover={{ scale: 1.02 }}
                    className="bg-card rounded-xl p-6 border hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="font-semibold text-lg">{room.name}</h3>
                      <Badge variant="default">Owner</Badge>
                    </div>
                    
                    {room.description && (
                      <p className="text-muted-foreground text-sm mb-4">{room.description}</p>
                    )}
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{room.sessionDuration}m</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="w-4 h-4" />
                        <span>{room.currentParticipants}/{room.maxParticipants || "∞"}</span>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Button 
                        variant="outline"
                        className="flex-1"
                        onClick={() => setSelectedRoomId(room._id)}
                      >
                        Manage
                      </Button>
                      <Button 
                        variant="destructive"
                        size="sm"
                        onClick={() => handleLeaveRoom(room._id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Task Handoff Section */}
          {selectedRoomId && (
            <Card>
              <CardHeader>
                <CardTitle>Task Handoff</CardTitle>
                <CardDescription>Donate or claim tasks in this room</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Donate Task */}
                <div>
                  <h3 className="font-semibold mb-4">Donate a Task</h3>
                  <div className="space-y-4">
                    <div>
                      <Label>Select Task</Label>
                      <Select onValueChange={(value) => {
                        const task = userTasks?.find(t => t._id === value);
                        setSelectedTask(task);
                      }}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a task to donate" />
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

                    <div>
                      <Label htmlFor="timeInvested">Time Invested (minutes)</Label>
                      <Input
                        id="timeInvested"
                        type="number"
                        value={timeInvested}
                        onChange={(e) => setTimeInvested(parseInt(e.target.value))}
                        placeholder="0"
                      />
                    </div>

                    <div>
                      <Label htmlFor="handoffNotes">Notes for Next Person</Label>
                      <Textarea
                        id="handoffNotes"
                        value={handoffNotes}
                        onChange={(e) => setHandoffNotes(e.target.value)}
                        placeholder="Any notes or context..."
                      />
                    </div>

                    <Button 
                      onClick={handleDonateTask}
                      disabled={!selectedTask}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Donate Task
                    </Button>
                  </div>
                </div>

                {/* Available Tasks */}
                {sharedTasks && sharedTasks.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-4">Available Tasks to Claim</h3>
                    <div className="space-y-4">
                      {sharedTasks.map((sharedTask: any) => (
                        <Card key={sharedTask._id}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="font-semibold">{sharedTask.title}</h4>
                                {sharedTask.description && (
                                  <p className="text-muted-foreground text-sm mt-1">
                                    {sharedTask.description}
                                  </p>
                                )}
                                <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                                  <span>Time invested: {sharedTask.timeInvested}m</span>
                                  <Badge variant="outline">{sharedTask.priority}</Badge>
                                </div>
                                {sharedTask.notes && (
                                  <p className="text-sm mt-2 p-2 bg-muted rounded">
                                    <strong>Notes:</strong> {sharedTask.notes}
                                  </p>
                                )}
                              </div>
                              <Button 
                                size="sm"
                                onClick={() => handleClaimTask(sharedTask._id)}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                Claim
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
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