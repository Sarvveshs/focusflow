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
  DialogTrigger 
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
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  // Form state for creating rooms
  const [roomForm, setRoomForm] = useState({
    name: "",
    description: "",
    isPublic: true,
    maxParticipants: 10,
    sessionType: "pomodoro" as "pomodoro" | "deep_work" | "break" | "custom",
    sessionDuration: 25,
    tags: ""
  });

  const focusRooms = useQuery(api.focusRooms.getUserFocusRooms);
  const userRooms = useQuery(api.focusRooms.getUserFocusRooms);
  const roomParticipants = selectedRoom ? useQuery(api.focusRooms.getRoomParticipants, { roomId: selectedRoom._id }) : null;

  const createRoom = useMutation(api.focusRooms.createFocusRoom);
  const joinRoom = useMutation(api.focusRooms.joinFocusRoom);
  const leaveRoom = useMutation(api.focusRooms.leaveFocusRoom);
  const deleteRoom = useMutation(api.focusRooms.deleteFocusRoom);
  const updateStatus = useMutation(api.focusRooms.updateParticipantStatus);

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

  const handleJoinRoom = async (roomId: Id<"focusRooms">) => {
    try {
      await joinRoom({ roomId, status: "focusing" });
      toast("Joined focus room successfully!");
    } catch (error: any) {
      toast(error.message || "Failed to join room");
    }
  };

  const handleLeaveRoom = async (roomId: Id<"focusRooms">) => {
    try {
      await leaveRoom({ roomId });
      toast("Left focus room");
    } catch (error) {
      toast("Failed to leave room");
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
            {focusRooms?.map((room: any) => (
              <motion.div
                key={room._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                className="bg-gray-800 rounded-lg border border-gray-600 hover:border-gray-500 transition-all"
              >
                <Card className="bg-transparent border-none">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold mb-2 text-white text-base sm:text-lg truncate">
                          {room.name}
                        </h3>
                        <div className="flex items-center space-x-2 mb-2">
                          <Badge variant="outline" className="text-xs border-gray-500 text-gray-200 bg-gray-700">
                            {room.sessionType.replace('_', ' ')}
                          </Badge>
                          <Badge variant="outline" className="text-xs border-gray-500 text-gray-200 bg-gray-700">
                            {room.sessionDuration}m
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-1 text-sm text-gray-300">
                        <Users className="w-4 h-4" />
                        <span>{room.currentParticipants}/{room.maxParticipants || '∞'}</span>
                      </div>
                    </div>

                    {room.description && (
                      <p className="text-gray-200 text-sm sm:text-base mb-4 line-clamp-2">
                        {room.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-sm text-gray-300 mb-4">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{room.sessionDuration} minutes</span>
                      </div>
                      
                      {room.isPublic && (
                        <Badge variant="secondary" className="text-xs bg-green-900/30 text-green-300 border-green-700">
                          Public
                        </Badge>
                      )}
                    </div>

                    {/* Mobile-Optimized Action Buttons */}
                    <div className="flex items-center justify-between">
                      <Button
                        size="sm"
                        className="bg-red-600 hover:bg-red-700 text-white flex-1 mr-2 h-10"
                        onClick={() => handleJoinRoom(room._id)}
                      >
                        <Users className="w-4 h-4 mr-2" />
                        Join Room
                      </Button>
                      
                      {room.createdBy === user?._id && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteRoom(room._id)}
                          className="h-10 w-10 text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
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