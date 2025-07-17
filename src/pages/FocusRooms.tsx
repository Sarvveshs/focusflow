import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { 
  Users, 
  Plus, 
  Clock, 
  Play, 
  Pause, 
  UserPlus, 
  Settings,
  Globe,
  Lock,
  Coffee,
  Brain,
  Target,
  Zap,
  Heart,
  Smile,
  Search,
  Filter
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

  const publicRooms = useQuery(api.focusRooms.getPublicFocusRooms);
  const userRooms = useQuery(api.focusRooms.getUserFocusRooms);
  const roomParticipants = selectedRoom ? useQuery(api.focusRooms.getRoomParticipants, { roomId: selectedRoom._id }) : null;

  const createRoom = useMutation(api.focusRooms.createFocusRoom);
  const joinRoom = useMutation(api.focusRooms.joinFocusRoom);
  const leaveRoom = useMutation(api.focusRooms.leaveFocusRoom);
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

  const filteredRooms = publicRooms?.filter(room => {
    const matchesSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         room.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === "all" || room.sessionType === filterType;
    return matchesSearch && matchesFilter;
  });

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
              <Link to="/focus-rooms" className="bg-red-600 text-white px-3 py-2 rounded-md">
                Focus Rooms
              </Link>
              <Link to="/analytics" className="text-gray-400 hover:text-white transition-colors">
                Analytics
              </Link>
              <Link to="/settings" className="text-gray-400 hover:text-white transition-colors">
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
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">Focus Rooms</h1>
              <p className="text-gray-400">Join collaborative focus sessions with others</p>
            </div>
            
            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
              <DialogTrigger asChild>
                <Button className="bg-red-600 hover:bg-red-700 mt-4 md:mt-0">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Room
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] bg-gray-900 border-gray-800">
                <DialogHeader>
                  <DialogTitle>Create Focus Room</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateRoom} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Room Name *</Label>
                    <Input
                      id="name"
                      value={roomForm.name}
                      onChange={(e) => setRoomForm({...roomForm, name: e.target.value})}
                      placeholder="Enter room name..."
                      required
                      className="bg-gray-800 border-gray-700"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={roomForm.description}
                      onChange={(e) => setRoomForm({...roomForm, description: e.target.value})}
                      placeholder="Room description..."
                      className="bg-gray-800 border-gray-700"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="sessionType">Session Type</Label>
                      <Select value={roomForm.sessionType} onValueChange={(value: any) => setRoomForm({...roomForm, sessionType: value})}>
                        <SelectTrigger className="bg-gray-800 border-gray-700">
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
                      <Label htmlFor="sessionDuration">Duration (minutes)</Label>
                      <Input
                        id="sessionDuration"
                        type="number"
                        value={roomForm.sessionDuration}
                        onChange={(e) => setRoomForm({...roomForm, sessionDuration: parseInt(e.target.value)})}
                        placeholder="25"
                        className="bg-gray-800 border-gray-700"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="maxParticipants">Max Participants</Label>
                    <Input
                      id="maxParticipants"
                      type="number"
                      value={roomForm.maxParticipants}
                      onChange={(e) => setRoomForm({...roomForm, maxParticipants: parseInt(e.target.value)})}
                      placeholder="10"
                      className="bg-gray-800 border-gray-700"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isPublic"
                      checked={roomForm.isPublic}
                      onCheckedChange={(checked) => setRoomForm({...roomForm, isPublic: checked})}
                    />
                    <Label htmlFor="isPublic">Public Room</Label>
                  </div>

                  <div>
                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                    <Input
                      id="tags"
                      value={roomForm.tags}
                      onChange={(e) => setRoomForm({...roomForm, tags: e.target.value})}
                      placeholder="productivity, study, work"
                      className="bg-gray-800 border-gray-700"
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-4">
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

          {/* Search and Filters */}
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search rooms..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-gray-800 border-gray-700"
                />
              </div>
            </div>
            
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-40 bg-gray-800 border-gray-700">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="pomodoro">Pomodoro</SelectItem>
                <SelectItem value="deep_work">Deep Work</SelectItem>
                <SelectItem value="break">Break</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* My Rooms Section */}
          {userRooms && userRooms.length > 0 && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4">My Rooms</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userRooms.map((room) => (
                  <motion.div
                    key={room._id}
                    whileHover={{ scale: 1.02 }}
                    className="bg-gray-900 rounded-lg border border-gray-800 hover:border-gray-700 transition-all"
                  >
                    <Card className="bg-transparent border-none">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg mb-2">{room.name}</CardTitle>
                            <div className="flex items-center space-x-2">
                              <div className={`w-2 h-2 rounded-full ${getSessionTypeColor(room.sessionType)}`}></div>
                              <Badge variant="outline" className="text-xs">
                                {room.sessionType}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {room.sessionDuration}m
                              </Badge>
                            </div>
                          </div>
                          {room.isPublic ? <Globe className="w-4 h-4 text-green-500" /> : <Lock className="w-4 h-4 text-yellow-500" />}
                        </div>
                      </CardHeader>
                      <CardContent>
                        {room.description && (
                          <p className="text-gray-400 text-sm mb-3">{room.description}</p>
                        )}
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                          <div className="flex items-center space-x-1">
                            <Users className="w-3 h-3" />
                            <span>{room.currentParticipants}/{room.maxParticipants}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            {getSessionTypeIcon(room.sessionType)}
                            <span>{room.sessionDuration}m</span>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" className="flex-1 bg-red-600 hover:bg-red-700">
                            <Settings className="w-3 h-3 mr-1" />
                            Manage
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Public Rooms Section */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Public Rooms</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRooms?.map((room) => (
                <motion.div
                  key={room._id}
                  whileHover={{ scale: 1.02 }}
                  className="bg-gray-900 rounded-lg border border-gray-800 hover:border-gray-700 transition-all"
                >
                  <Card className="bg-transparent border-none">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2">{room.name}</CardTitle>
                          <div className="flex items-center space-x-2 mb-2">
                            <div className={`w-2 h-2 rounded-full ${getSessionTypeColor(room.sessionType)}`}></div>
                            <Badge variant="outline" className="text-xs">
                              {room.sessionType}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {room.sessionDuration}m
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-500">by {room.creatorName}</p>
                        </div>
                        <Globe className="w-4 h-4 text-green-500" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      {room.description && (
                        <p className="text-gray-400 text-sm mb-3">{room.description}</p>
                      )}
                      
                      {room.tags && room.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {room.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                        <div className="flex items-center space-x-1">
                          <Users className="w-3 h-3" />
                          <span>{room.currentParticipants}/{room.maxParticipants}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          {getSessionTypeIcon(room.sessionType)}
                          <span>{room.sessionDuration}m</span>
                        </div>
                      </div>

                      <Button 
                        size="sm" 
                        className="w-full bg-red-600 hover:bg-red-700"
                        onClick={() => handleJoinRoom(room._id)}
                        disabled={room.currentParticipants >= (room.maxParticipants || 10)}
                      >
                        <UserPlus className="w-3 h-3 mr-1" />
                        {room.currentParticipants >= (room.maxParticipants || 10) ? "Room Full" : "Join Room"}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {(!filteredRooms || filteredRooms.length === 0) && (
              <div className="text-center py-20">
                <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No focus rooms found</h3>
                <p className="text-gray-400 mb-6">
                  {searchTerm || filterType !== "all" 
                    ? "Try adjusting your search or filters" 
                    : "Be the first to create a focus room!"
                  }
                </p>
                <Button 
                  className="bg-red-600 hover:bg-red-700"
                  onClick={() => setIsCreateModalOpen(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Room
                </Button>
              </div>
            )}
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