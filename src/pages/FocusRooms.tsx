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

function FocusRoomsContent() {
  const { user } = useAuth();
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [currentRoom, setCurrentRoom] = useState<any>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [donationNotes, setDonationNotes] = useState("");
  const [handoffNotes, setHandoffNotes] = useState("");
  const [timeInvested, setTimeInvested] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [roomForm, setRoomForm] = useState({
    name: "",
    description: "",
    sessionType: "pomodoro" as "pomodoro" | "deep_work" | "break" | "custom",
    sessionDuration: 25,
    maxParticipants: 10,
    isPublic: true,
    tags: ""
  });

  const focusRooms = useQuery(api.focusRooms.getPublicRooms);
  const userRooms = useQuery(api.focusRooms.getUserRooms);
  const roomParticipants = selectedRoom 
    ? useQuery(api.focusRooms.getRoomParticipants, { roomId: selectedRoom._id })
    : undefined;
  const participants = currentRoom 
    ? useQuery(api.focusRooms.getRoomParticipants, { roomId: currentRoom._id })
    : undefined;
  const sharedTasks = currentRoom 
    ? useQuery(api.taskHandoff.getRoomSharedTasks, { roomId: currentRoom._id })
    : undefined;
  const userTasks = useQuery(api.tasks.getUserTasks, {});

  const createRoom = useMutation(api.focusRooms.createFocusRoom);
  const joinRoom = useMutation(api.focusRooms.joinRoom);
  const leaveRoom = useMutation(api.focusRooms.leaveRoom);
  const deleteRoom = useMutation(api.focusRooms.deleteFocusRoom);
  const donateTask = useMutation(api.taskHandoff.donateTask);
  const claimTask = useMutation(api.taskHandoff.claimSharedTask);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createRoom({
        name: roomForm.name,
        description: roomForm.description || undefined,
        isPublic: roomForm.isPublic,
        maxParticipants: roomForm.maxParticipants,
        sessionType: roomForm.sessionType,
        sessionDuration: roomForm.sessionDuration,
        tags: roomForm.tags ? roomForm.tags.split(",").map(t => t.trim()) : undefined
      });
      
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
      toast("Focus room created successfully!");
    } catch (error) {
      toast("Failed to create focus room");
    }
  };

  const handleJoinRoom = async (room: any) => {
    try {
      await joinRoom({ roomId: room._id });
      setCurrentRoom(room);
      toast.success(`Joined ${room.name}!`);
    } catch (error) {
      toast.error("Failed to join room");
    }
  };

  const handleLeaveRoom = async (action?: string) => {
    if (!currentRoom) return;
    
    try {
      if (action === "donate" && selectedTaskId && handoffNotes) {
        await donateTask({
          taskId: selectedTaskId as Id<"tasks">,
          roomId: currentRoom._id,
          timeInvested: timeInvested,
          notes: handoffNotes,
        });
        toast.success("Task donated to room!");
      }
      
      await leaveRoom({ roomId: currentRoom._id });
      setCurrentRoom(null);
      setIsLeaveModalOpen(false);
      setSelectedTaskId("");
      setSelectedTask(null);
      setDonationNotes("");
      setHandoffNotes("");
      setTimeInvested(0);
      toast.success("Left room successfully");
    } catch (error) {
      toast.error("Failed to leave room");
    }
  };

  const handleDeleteRoom = async (roomId: Id<"focusRooms">) => {
    try {
      await deleteRoom({ roomId });
      toast.success("Room deleted successfully");
    } catch (error) {
      toast.error("Failed to delete room");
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

  const getSessionTypeIcon = (type: string) => {
    switch (type) {
      case "pomodoro": return <Clock className="w-4 h-4" />;
      case "deep_work": return <Brain className="w-4 h-4" />;
      case "break": return <Coffee className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  const getSessionTypeColor = (type: string) => {
    switch (type) {
      case "pomodoro": return "bg-red-500";
      case "deep_work": return "bg-blue-500";
      case "break": return "bg-green-500";
      default: return "bg-purple-500";
    }
  };

  const filteredRooms = focusRooms?.filter((room: any) => {
    if (filterType !== "all" && room.sessionType !== filterType) return false;
    if (searchTerm && !room.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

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
              <Link to="/focus-rooms" className="bg-red-600 text-white px-3 py-2 rounded-md text-sm">
                Focus Rooms
              </Link>
              <Link to="/analytics" className="text-gray-200 hover:text-white transition-colors text-sm">
                Analytics
              </Link>
              <Link to="/settings" className="text-gray-200 hover:text-white transition-colors text-sm">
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
          className="max-w-7xl mx-auto"
        >
          {/* Header Section - Mobile Responsive */}
          <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mb-6 sm:mb-8">
            <div>
              <h1 className="text-2xl sm:text-4xl font-bold mb-1 sm:mb-2 text-white">Focus Rooms</h1>
              <p className="text-gray-200 text-sm sm:text-base">Join collaborative focus sessions</p>
            </div>
            
            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
              <DialogTrigger asChild>
                <Button className="bg-red-600 hover:bg-red-700 w-full sm:w-auto text-white font-medium">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Room
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[95vw] max-w-[500px] max-h-[90vh] overflow-y-auto bg-gray-800 border-gray-600 text-white">
                <DialogHeader>
                  <DialogTitle className="text-white text-lg sm:text-xl font-bold">Create Focus Room</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateRoom} className="space-y-4 sm:space-y-6">
                  <div>
                    <Label htmlFor="name" className="text-white text-sm font-medium mb-2 block">Room Name *</Label>
                    <Input
                      id="name"
                      value={roomForm.name}
                      onChange={(e) => setRoomForm({...roomForm, name: e.target.value})}
                      placeholder="Enter room name..."
                      required
                      className="bg-gray-700 border-gray-500 text-white placeholder-gray-300 focus:border-red-500 focus:ring-red-500 text-base h-12"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description" className="text-white text-sm font-medium mb-2 block">Description</Label>
                    <Textarea
                      id="description"
                      value={roomForm.description}
                      onChange={(e) => setRoomForm({...roomForm, description: e.target.value})}
                      placeholder="Room description..."
                      className="bg-gray-700 border-gray-500 text-white placeholder-gray-300 focus:border-red-500 focus:ring-red-500 min-h-[100px] text-base"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="sessionType" className="text-white text-sm font-medium mb-2 block">Session Type</Label>
                      <Select value={roomForm.sessionType} onValueChange={(value: any) => setRoomForm({...roomForm, sessionType: value})}>
                        <SelectTrigger className="bg-gray-700 border-gray-500 text-white focus:border-red-500 focus:ring-red-500 h-12">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-700 border-gray-500">
                          <SelectItem value="pomodoro" className="text-white hover:bg-gray-600">Pomodoro</SelectItem>
                          <SelectItem value="deep_work" className="text-white hover:bg-gray-600">Deep Work</SelectItem>
                          <SelectItem value="break" className="text-white hover:bg-gray-600">Break</SelectItem>
                          <SelectItem value="custom" className="text-white hover:bg-gray-600">Custom</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="sessionDuration" className="text-white text-sm font-medium mb-2 block">Duration (minutes)</Label>
                      <Input
                        id="sessionDuration"
                        type="number"
                        value={roomForm.sessionDuration}
                        onChange={(e) => setRoomForm({...roomForm, sessionDuration: parseInt(e.target.value)})}
                        placeholder="25"
                        className="bg-gray-700 border-gray-500 text-white placeholder-gray-300 focus:border-red-500 focus:ring-red-500 text-base h-12"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="maxParticipants" className="text-white text-sm font-medium mb-2 block">Max Participants</Label>
                    <Input
                      id="maxParticipants"
                      type="number"
                      value={roomForm.maxParticipants}
                      onChange={(e) => setRoomForm({...roomForm, maxParticipants: parseInt(e.target.value)})}
                      placeholder="10"
                      className="bg-gray-700 border-gray-500 text-white placeholder-gray-300 focus:border-red-500 focus:ring-red-500 text-base h-12"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="isPublic"
                      checked={roomForm.isPublic}
                      onChange={(e) => setRoomForm({...roomForm, isPublic: e.target.checked})}
                      className="w-4 h-4 text-red-600 bg-gray-700 border-gray-500 rounded focus:ring-red-500"
                    />
                    <Label htmlFor="isPublic" className="text-white text-sm font-medium">Make room public</Label>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsCreateModalOpen(false)}
                      className="w-full sm:w-auto border-gray-500 text-white hover:bg-gray-700 h-12"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white h-12 font-medium"
                    >
                      Create Room
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Active Rooms Grid - Mobile Responsive */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {focusRooms?.map((room) => (
              <motion.div
                key={room._id}
                whileHover={{ scale: 1.02 }}
                className="bg-gray-800 rounded-lg border border-gray-600 hover:border-gray-500 transition-all cursor-pointer"
                onClick={() => setSelectedRoom(room)}
              >
                <Card className="bg-transparent border-none">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-white text-base sm:text-lg truncate">
                        {room.name}
                      </h3>
                      <Badge variant="outline" className="text-xs border-gray-500 text-gray-200 bg-gray-700">
                        {room.sessionType}
                      </Badge>
                    </div>

                    {room.description && (
                      <p className="text-gray-200 text-sm mb-3 line-clamp-2">
                        {room.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-sm text-gray-300 mb-4">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{room.sessionDuration}m</span>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Users className="w-4 h-4" />
                        <span>{roomParticipants?.length || 0} participants</span>
                      </div>
                    </div>

                    <Button 
                      className="w-full bg-red-600 hover:bg-red-700 h-10"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleJoinRoom(room);
                      }}
                    >
                      Join Room
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Empty State - Mobile Optimized */}
          {(!focusRooms || focusRooms.length === 0) && (
            <div className="text-center py-12 sm:py-20">
              <h3 className="text-xl sm:text-2xl font-semibold mb-3 text-white">No active rooms</h3>
              <p className="text-gray-200 mb-6 text-base sm:text-lg">Create the first focus room!</p>
              <Button 
                className="bg-red-600 hover:bg-red-700 w-full sm:w-auto h-12 text-base font-medium"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <Plus className="w-5 h-5 mr-2" />
                Create Room
              </Button>
            </div>
          )}

          {/* Current Room View */}
          {currentRoom && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Room Header */}
              <Card className="bg-gradient-to-r from-red-600 to-red-700 border-red-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold mb-2">{currentRoom.name}</h2>
                      <p className="text-red-100">{currentRoom.description}</p>
                      <div className="flex items-center space-x-4 mt-3">
                        <Badge variant="secondary">{currentRoom.sessionType}</Badge>
                        <span className="text-red-100">{currentRoom.sessionDuration} minutes</span>
                        <span className="text-red-100">{participants?.length || 0} participants</span>
                      </div>
                    </div>
                    <Dialog open={isLeaveModalOpen} onOpenChange={setIsLeaveModalOpen}>
                      <DialogTrigger asChild>
                        <Button variant="secondary">Leave Room</Button>
                      </DialogTrigger>
                      <DialogContent className="bg-gray-800 border-gray-600 text-white max-w-md">
                        <DialogHeader>
                          <DialogTitle>Leave Focus Room</DialogTitle>
                          <DialogDescription className="text-gray-300">
                            Do you have an unfinished task you'd like to pass on?
                          </DialogDescription>
                        </DialogHeader>
                        
                        <div className="space-y-4">
                          {/* Task Selection */}
                          <div>
                            <Label className="text-white">Current Task (Optional)</Label>
                            <Select onValueChange={(value) => {
                              const task = userTasks?.find((t: any) => t._id === value);
                              setSelectedTaskId(value);
                              setSelectedTask(task || null);
                              setTimeInvested(task?.actualTime || 0);
                            }}>
                              <SelectTrigger className="bg-gray-700 border-gray-500">
                                <SelectValue placeholder="Select a task to hand off" />
                              </SelectTrigger>
                              <SelectContent className="bg-gray-700 border-gray-500">
                                {userTasks?.filter((t: any) => t.status !== "completed").map((task: any) => (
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
                                <Label className="text-white">Time Invested (minutes)</Label>
                                <Input
                                  type="number"
                                  placeholder="Minutes invested"
                                  value={timeInvested}
                                  onChange={(e) => setTimeInvested(parseInt(e.target.value) || 0)}
                                  className="bg-gray-700 border-gray-500 text-white"
                                />
                              </div>
                              <div>
                                <Label className="text-white">Notes for the next person...</Label>
                                <Textarea
                                  placeholder="Notes for the next person..."
                                  value={handoffNotes}
                                  onChange={(e) => setHandoffNotes(e.target.value)}
                                  className="bg-gray-700 border-gray-500 text-white"
                                />
                              </div>
                            </>
                          )}
                        </div>

                        <DialogFooter className="flex-col space-y-2">
                          {selectedTask ? (
                            <>
                              <Button 
                                className="bg-red-600 hover:bg-red-700"
                                onClick={() => handleLeaveRoom("donate")}
                              >
                                Donate Task
                              </Button>
                              <Button 
                                variant="outline"
                                onClick={() => handleLeaveRoom("save")}
                              >
                                Save for Later
                              </Button>
                              <Button 
                                variant="destructive"
                                onClick={() => handleLeaveRoom("delete")}
                              >
                                Delete Task
                              </Button>
                            </>
                          ) : (
                            <Button 
                              onClick={() => handleLeaveRoom()}
                              className="w-full"
                            >
                              Leave Room
                            </Button>
                          )}
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>

              {/* Shared Tasks Pool */}
              {sharedTasks && sharedTasks.length > 0 && (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center space-x-2">
                      <span>♻️</span>
                      <span>Available Tasks from Others</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4">
                      {sharedTasks.map((task) => (
                        <motion.div
                          key={task._id}
                          whileHover={{ scale: 1.02 }}
                          className="bg-gray-800 rounded-lg p-4 border border-gray-700"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-white mb-1">{task.title}</h4>
                              <p className="text-gray-400 text-sm mb-2">
                                From: {task.originalUserName} • {task.timeInvested}m invested
                              </p>
                              {task.description && (
                                <p className="text-gray-300 text-sm mb-2 line-clamp-2">
                                  {task.description}
                                </p>
                              )}
                              {task.notes && (
                                <p className="text-blue-300 text-sm italic">
                                  "{task.notes}"
                                </p>
                              )}
                              <div className="flex items-center space-x-2 mt-2">
                                <Badge variant="outline">{task.priority}</Badge>
                                {task.estimatedTimeRemaining && (
                                  <Badge variant="secondary">
                                    ~{task.estimatedTimeRemaining}m left
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <Button
                              onClick={() => handleClaimTask(task._id)}
                              className="bg-green-600 hover:bg-green-700 ml-4"
                            >
                              Claim Task
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Participants Section */}
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold mb-2">Participants</h3>
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4" />
                    <span>{participants?.length || 0}</span>
                  </div>
                </div>
                
                <div className="flex flex-col space-y-2">
                  {participants?.map((participant) => (
                    <div key={participant._id} className="flex items-center space-x-2">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback>{participant.user?.name?.[0] || "U"}</AvatarFallback>
                      </Avatar>
                      <span>{participant.user?.name || "Unknown User"}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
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