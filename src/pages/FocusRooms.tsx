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
import { useFocusSession } from "@/contexts/FocusSessionContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function FocusRoomsContent() {
  const { user } = useAuth();
  const { state: sessionState, dispatch: sessionDispatch } = useFocusSession();
  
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
  const [timerDuration, setTimerDuration] = useState(25);
  const [showTimerModal, setShowTimerModal] = useState(false);
  const [selectedRoomForTimer, setSelectedRoomForTimer] = useState<any>(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getRemainingTime = () => {
    if (!sessionState.currentSession) return 0;
    const totalSeconds = sessionState.currentSession.duration * 60;
    return Math.max(0, totalSeconds - sessionState.currentSession.elapsed);
  };

  const isTimerComplete = () => {
    return getRemainingTime() === 0;
  };

  const handleStartFocusWithTimer = (room: any) => {
    setSelectedRoomForTimer(room);
    setShowTimerModal(true);
  };

  const handleConfirmTimer = async () => {
    if (!selectedRoomForTimer || timerDuration < 1) {
      toast.error("Please set a valid timer duration");
      return;
    }

    try {
      // Join the room first
      await joinRoom({ roomId: selectedRoomForTimer._id });
      
      // Start the session in context
      sessionDispatch({
        type: 'START_SESSION',
        payload: {
          roomId: selectedRoomForTimer._id,
          startTime: Date.now(),
          duration: timerDuration,
          isPaused: false,
          type: 'custom',
        },
      });

      setShowTimerModal(false);
      setSelectedRoomForTimer(null);
      toast.success(`Focus session started for ${timerDuration} minutes!`);
    } catch (error) {
      toast.error("Failed to start focus session");
    }
  };

  const handleCompleteSession = async () => {
    if (!sessionState.currentSession || !isTimerComplete()) {
      const remaining = getRemainingTime();
      const mins = Math.floor(remaining / 60);
      const secs = remaining % 60;
      toast.error(`Focus session in progress. Completion available in ${mins}m ${secs}s`);
      return;
    }

    try {
      // Complete the session in backend
      await completeFocusSession({
        sessionId: sessionState.currentSession.id as any,
        actualDuration: sessionState.currentSession.duration,
      });

      // Update context
      sessionDispatch({ type: 'COMPLETE_SESSION' });
      
      // Update user stats
      await updateUserStats({
        pointsEarned: sessionState.currentSession.duration * 10,
        focusTimeAdded: sessionState.currentSession.duration,
        streakUpdate: true,
      });

      toast.success("Focus session completed! Points earned!");
    } catch (error) {
      toast.error("Failed to complete session");
    }
  };

  const handleExitSession = () => {
    setShowExitConfirm(true);
  };

  const confirmExitSession = async () => {
    if (sessionState.currentSession?.roomId) {
      try {
        await leaveRoom({ roomId: sessionState.currentSession.roomId });
      } catch (error) {
        console.error("Error leaving room:", error);
      }
    }
    
    sessionDispatch({ type: 'EXIT_SESSION' });
    setShowExitConfirm(false);
    toast.info("Focus session exited");
  };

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

      {/* Active Session Display */}
      {sessionState.currentSession && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-20 left-4 right-4 z-40"
        >
          <Card className="bg-gradient-to-r from-red-600 to-red-700 border-red-500 shadow-xl">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="text-white">
                    <h3 className="font-semibold">Focus Session Active</h3>
                    <p className="text-red-100 text-sm">
                      {sessionState.currentSession.duration} minute session
                    </p>
                  </div>
                  <div className="text-2xl font-mono text-white">
                    {formatTime(getRemainingTime())}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => sessionDispatch({ 
                      type: sessionState.currentSession?.isPaused ? 'RESUME_SESSION' : 'PAUSE_SESSION' 
                    })}
                    className="bg-white text-red-600 hover:bg-gray-100"
                  >
                    {sessionState.currentSession.isPaused ? (
                      <>
                        <Play className="w-4 h-4 mr-1" />
                        Resume
                      </>
                    ) : (
                      <>
                        <Pause className="w-4 h-4 mr-1" />
                        Pause
                      </>
                    )}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleCompleteSession}
                    disabled={!isTimerComplete()}
                    className={`${
                      isTimerComplete() 
                        ? "bg-green-600 text-white hover:bg-green-700" 
                        : "bg-gray-400 text-gray-600 cursor-not-allowed"
                    }`}
                    title={!isTimerComplete() ? `Complete available in ${formatTime(getRemainingTime())}` : "Complete session"}
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Complete
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleExitSession}
                    className="bg-gray-600 text-white hover:bg-gray-700"
                  >
                    Exit
                  </Button>
                </div>
              </div>
              {!isTimerComplete() && (
                <div className="mt-2">
                  <div className="w-full bg-red-800 rounded-full h-2">
                    <div 
                      className="bg-white h-2 rounded-full transition-all duration-1000"
                      style={{ 
                        width: `${((sessionState.currentSession.duration * 60 - getRemainingTime()) / (sessionState.currentSession.duration * 60)) * 100}%` 
                      }}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Main Content */}
      <main className={`px-4 sm:px-6 pb-6 ${sessionState.currentSession ? 'pt-44' : 'pt-24'}`}>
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

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>{room.currentParticipants}/{room.maxParticipants || '∞'}</span>
                    </div>
                    <Button 
                      size="sm" 
                      className="bg-red-600 hover:bg-red-700 text-white"
                      onClick={() => handleStartFocusWithTimer(room)}
                      disabled={!!sessionState.currentSession}
                    >
                      <Play className="w-3 h-3 mr-1" />
                      Start Focus
                    </Button>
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

      {/* Timer Duration Modal */}
      <Dialog open={showTimerModal} onOpenChange={setShowTimerModal}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Set Focus Timer</DialogTitle>
            <DialogDescription>
              Choose how long you want to focus. The Complete button will be locked until the timer finishes.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="duration" className="text-sm font-medium mb-2 block">
                Duration (minutes)
              </Label>
              <Input
                id="duration"
                type="number"
                value={timerDuration}
                onChange={(e) => setTimerDuration(parseInt(e.target.value) || 1)}
                min="1"
                max="180"
                className="h-12 text-base"
              />
            </div>
            
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={() => setTimerDuration(25)}
                className="flex-1"
              >
                25 min
              </Button>
              <Button
                variant="outline"
                onClick={() => setTimerDuration(50)}
                className="flex-1"
              >
                50 min
              </Button>
              <Button
                variant="outline"
                onClick={() => setTimerDuration(90)}
                className="flex-1"
              >
                90 min
              </Button>
            </div>
          </div>

          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowTimerModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmTimer}
              className="bg-primary hover:bg-primary/90"
            >
              Start Focus Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Exit Confirmation Modal */}
      <Dialog open={showExitConfirm} onOpenChange={setShowExitConfirm}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Exit Focus Session?</DialogTitle>
            <DialogDescription>
              Are you sure you want to exit? Your progress will be saved but the session won't be completed.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowExitConfirm(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmExitSession}
              variant="destructive"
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