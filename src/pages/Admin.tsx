import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { 
  Users, 
  Shield, 
  Trash2, 
  Search,
  Settings,
  TrendingUp,
  Star,
  Play,
  AlertTriangle,
  Clock,
  UserX
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserButton } from "@/components/auth/UserButton";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function AdminContent() {
  const { user } = useAuth();
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    type: 'user' | 'room';
    id: string;
    name: string;
  } | null>(null);

  // Queries
  const allUsers = useQuery(api.admin.getAllUsers);
  const allFocusRooms = useQuery(api.admin.getAllFocusRooms);
  const userStats = useQuery(api.admin.getUserStats);

  // Mutations
  const deleteUser = useMutation(api.admin.deleteUser);
  const adminDeleteFocusRoom = useMutation(api.admin.adminDeleteFocusRoom);
  const updateUserRole = useMutation(api.admin.updateUserRole);

  const navigationItems = [
    { label: "Home", path: "/dashboard" },
    { label: "My List", path: "/my-list" },
    { label: "Focus Rooms", path: "/focus-rooms" },
    { label: "Analytics", path: "/analytics" },
    { label: "Gamification", path: "/gamification" },
    { label: "Settings", path: "/settings" },
    { label: "Admin", path: "/admin", active: true },
  ];

  // Check if user is admin
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground mb-4">
              You need admin privileges to access this page.
            </p>
            <Link to="/dashboard">
              <Button>Return to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleDeleteUser = async () => {
    if (!deleteConfirmation || deleteConfirmation.type !== 'user') return;
    
    try {
      await deleteUser({ userId: deleteConfirmation.id as any });
      toast.success("User deleted successfully");
      setDeleteConfirmation(null);
    } catch (error) {
      toast.error("Failed to delete user");
    }
  };

  const handleDeleteRoom = async () => {
    if (!deleteConfirmation || deleteConfirmation.type !== 'room') return;
    
    try {
      await adminDeleteFocusRoom({ roomId: deleteConfirmation.id as any });
      toast.success("Focus room deleted permanently");
      setDeleteConfirmation(null);
    } catch (error) {
      toast.error("Failed to delete room");
    }
  };

  const handleRoleUpdate = async (userId: string, newRole: string) => {
    try {
      await updateUserRole({ userId: userId as any, role: newRole as any });
      toast.success("User role updated successfully");
    } catch (error) {
      toast.error("Failed to update user role");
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
          {/* Header Section */}
          <div className="mb-8">
            <h1 className="text-3xl sm:text-5xl font-bold mb-3">Admin Panel</h1>
            <p className="text-muted-foreground text-lg">Manage users and focus rooms</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Total Users</p>
                    <p className="text-3xl font-bold">{allUsers?.length || 0}</p>
                  </div>
                  <Users className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Active Rooms</p>
                    <p className="text-3xl font-bold">
                      {allFocusRooms?.filter(room => room.isActive).length || 0}
                    </p>
                  </div>
                  <Play className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Total Rooms</p>
                    <p className="text-3xl font-bold">{allFocusRooms?.length || 0}</p>
                  </div>
                  <Shield className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Admin Users</p>
                    <p className="text-3xl font-bold">
                      {allUsers?.filter(user => user.role === "admin").length || 0}
                    </p>
                  </div>
                  <Settings className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs for Users and Rooms */}
          <Tabs defaultValue="users" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="users">User Management</TabsTrigger>
              <TabsTrigger value="rooms">Focus Room Management</TabsTrigger>
            </TabsList>

            {/* Users Tab */}
            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <CardTitle>All Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Level</TableHead>
                        <TableHead>Focus Time</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {allUsers?.map((user) => (
                        <TableRow key={user._id}>
                          <TableCell className="font-medium">
                            {user.name || "Anonymous"}
                          </TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <Badge variant={user.role === "admin" ? "destructive" : "secondary"}>
                              {user.role || "user"}
                            </Badge>
                          </TableCell>
                          <TableCell>{user.level || 1}</TableCell>
                          <TableCell>{user.totalFocusTime || 0}m</TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              {user.role !== "admin" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRoleUpdate(user._id, "admin")}
                                >
                                  Make Admin
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => setDeleteConfirmation({
                                  type: 'user',
                                  id: user._id,
                                  name: user.name || user.email || "Unknown"
                                })}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Focus Rooms Tab */}
            <TabsContent value="rooms">
              <Card>
                <CardHeader>
                  <CardTitle>All Focus Rooms</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Room Name</TableHead>
                        <TableHead>Creator</TableHead>
                        <TableHead>Participants</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Session Type</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {allFocusRooms?.map((room) => (
                        <TableRow key={room._id}>
                          <TableCell className="font-medium">{room.name}</TableCell>
                          <TableCell>{room.creatorName || "Unknown"}</TableCell>
                          <TableCell>
                            {room.currentParticipants}/{room.maxParticipants || "∞"}
                          </TableCell>
                          <TableCell>
                            <Badge variant={room.isActive ? "default" : "secondary"}>
                              {room.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell className="capitalize">{room.sessionType}</TableCell>
                          <TableCell>{room.sessionDuration}m</TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => setDeleteConfirmation({
                                type: 'room',
                                id: room._id,
                                name: room.name
                              })}
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Delete Permanently
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirmation} onOpenChange={() => setDeleteConfirmation(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {deleteConfirmation?.type === 'user' ? 'Delete User' : 'Delete Focus Room'}
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete{" "}
              <strong>{deleteConfirmation?.name}</strong>?{" "}
              {deleteConfirmation?.type === 'room' && 
                "This will remove all participants and shared tasks. This action cannot be undone."
              }
              {deleteConfirmation?.type === 'user' && 
                "This will permanently remove the user and all their data. This action cannot be undone."
              }
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmation(null)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={deleteConfirmation?.type === 'user' ? handleDeleteUser : handleDeleteRoom}
            >
              Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function Admin() {
  return (
    <Protected>
      <AdminContent />
    </Protected>
  );
}