import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { 
  Plus, 
  Search, 
  Filter,
  Star,
  Clock,
  Calendar,
  Edit,
  Trash2,
  CheckCircle,
  Brain,
  Loader2,
  List,
  LayoutGrid
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { UserButton } from "@/components/auth/UserButton";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

function MyListContent() {
  const { user } = useAuth();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [aiSuggestions, setAiSuggestions] = useState<Record<string, string>>({});
  const [loadingSuggestions, setLoadingSuggestions] = useState<Record<string, boolean>>({});
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");

  // Form state
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    priority: "medium" as "low" | "medium" | "high" | "urgent",
    estimatedTime: 25,
    tags: "",
    dueDate: ""
  });

  // Convex mutations and queries
  const userTasks = useQuery(api.tasks.getUserTasks, { 
    status: filterStatus as any, 
    priority: filterPriority as any 
  });
  const createTask = useMutation(api.tasks.createTask);
  const updateTask = useMutation(api.tasks.updateTask);
  const deleteTask = useMutation(api.tasks.deleteTask);
  const generateSuggestion = useAction(api.ai.generateTaskSuggestion);

  // Navigation items with admin access
  const navigationItems = [
    { label: "Home", path: "/dashboard" },
    { label: "My List", path: "/my-list", active: true },
    { label: "Focus Rooms", path: "/focus-rooms" },
    { label: "Analytics", path: "/analytics" },
    { label: "Settings", path: "/settings" },
    ...(user?.role === "admin" ? [{ label: "Admin", path: "/admin" }] : []),
  ];

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!taskForm.title.trim()) {
      toast.error("Task title is required");
      return;
    }

    try {
      const taskData = {
        title: taskForm.title.trim(),
        description: taskForm.description.trim() || undefined,
        priority: taskForm.priority as any,
        estimatedTime: taskForm.estimatedTime > 0 ? taskForm.estimatedTime : undefined,
        tags: taskForm.tags.trim() ? taskForm.tags.split(',').map(tag => tag.trim()).filter(Boolean) : undefined,
        dueDate: taskForm.dueDate ? new Date(taskForm.dueDate).getTime() : undefined,
      };

      await createTask(taskData);
      
      // Reset form
      setTaskForm({
        title: "",
        description: "",
        priority: "medium",
        estimatedTime: 25,
        tags: "",
        dueDate: ""
      });
      
      setIsCreateModalOpen(false);
      toast.success("Task created successfully!");
    } catch (error) {
      console.error("Error creating task:", error);
      toast.error("Failed to create task. Please try again.");
    }
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingTask || !taskForm.title.trim()) {
      toast.error("Task title is required");
      return;
    }

    try {
      const taskData = {
        taskId: editingTask._id,
        title: taskForm.title.trim(),
        description: taskForm.description.trim() || undefined,
        priority: taskForm.priority as any,
        estimatedTime: taskForm.estimatedTime > 0 ? taskForm.estimatedTime : undefined,
        tags: taskForm.tags.trim() ? taskForm.tags.split(',').map(tag => tag.trim()).filter(Boolean) : undefined,
        dueDate: taskForm.dueDate ? new Date(taskForm.dueDate).getTime() : undefined,
      };

      await updateTask(taskData);
      
      // Reset form
      setTaskForm({
        title: "",
        description: "",
        priority: "medium",
        estimatedTime: 25,
        tags: "",
        dueDate: ""
      });
      
      setEditingTask(null);
      setIsCreateModalOpen(false);
      toast.success("Task updated successfully!");
    } catch (error) {
      console.error("Error updating task:", error);
      toast.error("Failed to update task. Please try again.");
    }
  };

  const handleDeleteTask = (taskId: Id<"tasks">) => {
    deleteTask({ taskId });
    toast.success("Task deleted successfully!");
  };

  const handleToggleComplete = (taskId: Id<"tasks">, currentStatus: string) => {
    const newStatus = currentStatus === "completed" ? "todo" : "completed";
    updateTask({ taskId, status: newStatus as any });
    toast.success(`Task ${newStatus === "completed" ? "completed" : "reopened"}!`);
  };

  const handleTogglePin = (taskId: Id<"tasks">, isPinned: boolean) => {
    updateTask({ taskId, isPinned: !isPinned });
    toast.success(`Task ${!isPinned ? "pinned" : "unpinned"}!`);
  };

  const handleCompleteTask = async (taskId: Id<"tasks">) => {
    try {
      await updateTask({ 
        taskId, 
        status: "completed" as any,
      });
      toast.success("Task completed!");
    } catch (error) {
      toast.error("Failed to complete task");
    }
  };

  const handleGetAISuggestion = async (task: any) => {
    setLoadingSuggestions(prev => ({ ...prev, [task._id]: true }));
    
    try {
      const result = await generateSuggestion({
        taskTitle: task.title,
        description: task.description,
        priority: task.priority,
        estimatedTime: task.estimatedTime,
        category: task.tags?.[0] || "general",
      });
      
      setAiSuggestions(prev => ({ ...prev, [task._id]: result.suggestion }));
      toast.success("AI suggestion generated!");
    } catch (error) {
      toast.error("Failed to generate AI suggestion");
    } finally {
      setLoadingSuggestions(prev => ({ ...prev, [task._id]: false }));
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-500";
      case "high": return "bg-orange-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-green-500";
      default: return "bg-muted-foreground";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "text-green-400";
      case "in_progress": return "text-blue-400";
      case "todo": return "text-gray-400";
      default: return "text-gray-400";
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Mobile-Optimized Header - Match Focus Rooms Style */}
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
            {/* Mobile Navigation */}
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

      {/* Main Content - Mobile Optimized */}
      <main className="pt-24 px-4 sm:px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto space-y-8"
        >
          {/* Header Section with Create Button */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-3xl sm:text-5xl font-bold mb-3">My List</h1>
              <p className="text-muted-foreground text-lg">Manage your tasks and boost productivity</p>
            </div>
            
            {/* Create Task Button - Mobile Optimized */}
            <Button 
              className="bg-primary hover:bg-primary/90 text-primary-foreground w-full sm:w-auto h-12 text-base font-medium shadow-lg"
              onClick={() => {
                setEditingTask(null);
                setTaskForm({
                  title: "",
                  description: "",
                  priority: "medium",
                  estimatedTime: 25,
                  tags: "",
                  dueDate: ""
                });
                setIsCreateModalOpen(true);
              }}
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Task
            </Button>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2 bg-muted rounded-lg p-1">
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="h-8 px-3 text-sm"
              >
                <List className="w-4 h-4 mr-1" />
                List
              </Button>
              <Button
                variant={viewMode === "kanban" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("kanban")}
                className="h-8 px-3 text-sm"
              >
                <LayoutGrid className="w-4 h-4 mr-1" />
                Kanban
              </Button>
            </div>
          </div>

          {/* Filters - Mobile Optimized */}
          <div className="flex flex-wrap gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground font-medium">Filter:</span>
            </div>
            
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32 sm:w-36 bg-background border-border text-foreground text-sm h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="all" className="text-popover-foreground hover:bg-accent">All Status</SelectItem>
                <SelectItem value="todo" className="text-popover-foreground hover:bg-accent">To Do</SelectItem>
                <SelectItem value="in_progress" className="text-popover-foreground hover:bg-accent">In Progress</SelectItem>
                <SelectItem value="completed" className="text-popover-foreground hover:bg-accent">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-32 sm:w-36 bg-background border-border text-foreground text-sm h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="all" className="text-popover-foreground hover:bg-accent">All Priority</SelectItem>
                <SelectItem value="urgent" className="text-popover-foreground hover:bg-accent">Urgent</SelectItem>
                <SelectItem value="high" className="text-popover-foreground hover:bg-accent">High</SelectItem>
                <SelectItem value="medium" className="text-popover-foreground hover:bg-accent">Medium</SelectItem>
                <SelectItem value="low" className="text-popover-foreground hover:bg-accent">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tasks Grid - Mobile Responsive */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {userTasks?.map((task) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                className="bg-card rounded-lg border border-border hover:border-muted-foreground transition-all"
              >
                <Card className="bg-transparent border-none">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold mb-2 text-foreground text-base sm:text-lg truncate">
                          {task.title}
                        </h3>
                        <div className="flex items-center space-x-2 mb-2">
                          <div className={`w-3 h-3 rounded-full ${getPriorityColor(task.priority)}`}></div>
                          <Badge variant="outline" className="text-xs border-border text-muted-foreground bg-muted">
                            {task.priority}
                          </Badge>
                          <Badge variant="outline" className="text-xs border-border text-muted-foreground bg-muted">
                            {task.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleTogglePin(task._id, task.isPinned || false)}
                        className="flex-shrink-0 ml-2 h-10 w-10 hover:bg-muted"
                      >
                        <Star className={`w-4 h-4 ${task.isPinned ? 'text-yellow-500 fill-current' : 'text-muted-foreground'}`} />
                      </Button>
                    </div>

                    {task.description && (
                      <p className="text-muted-foreground text-sm sm:text-base mb-4 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                      {task.estimatedTime && (
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{task.estimatedTime}m</span>
                        </div>
                      )}
                      
                      {task.dueDate && (
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span className="truncate text-xs sm:text-sm">{new Date(task.dueDate).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>

                    {task.tags && task.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {task.tags.slice(0, 2).map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs bg-secondary text-secondary-foreground border-border">
                            {tag}
                          </Badge>
                        ))}
                        {task.tags.length > 2 && (
                          <Badge variant="secondary" className="text-xs bg-secondary text-secondary-foreground border-border">
                            +{task.tags.length - 2}
                          </Badge>
                        )}
                      </div>
                    )}

                    {/* Mobile-Optimized Action Buttons */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleGetAISuggestion(task)}
                          disabled={loadingSuggestions[task._id]}
                          className="h-10 w-10 hover:bg-muted"
                        >
                          {loadingSuggestions[task._id] ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Brain className="w-4 h-4 text-blue-500" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleToggleComplete(task._id, task.status)}
                          className="h-10 w-10 hover:bg-muted"
                        >
                          <CheckCircle className={`w-4 h-4 ${task.status === 'completed' ? 'text-green-500' : 'text-muted-foreground'}`} />
                        </Button>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingTask(task);
                            setTaskForm({
                              title: task.title,
                              description: task.description || "",
                              priority: task.priority,
                              estimatedTime: task.estimatedTime || 25,
                              tags: task.tags?.join(', ') || "",
                              dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : ""
                            });
                            setIsCreateModalOpen(true);
                          }}
                          className="h-10 w-10 hover:bg-muted"
                        >
                          <Edit className="w-4 h-4 text-muted-foreground" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteTask(task._id)}
                          className="h-10 w-10 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {aiSuggestions[task._id] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800"
                      >
                        <div className="flex items-start space-x-2">
                          <Brain className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">
                              AI Suggestion
                            </p>
                            <p className="text-sm text-blue-600 dark:text-blue-200">
                              {aiSuggestions[task._id]}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Empty State - Mobile Optimized */}
          {(!userTasks || userTasks.length === 0) && (
            <div className="text-center py-12 sm:py-20">
              <h3 className="text-xl sm:text-2xl font-semibold mb-3 text-foreground">No tasks yet</h3>
              <p className="text-muted-foreground mb-6 text-base sm:text-lg">Create your first task to get started!</p>
              <Button 
                className="bg-primary hover:bg-primary/90 text-primary-foreground w-full sm:w-auto h-12 text-base font-medium"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <Plus className="w-5 h-5 mr-2" />
                Create Task
              </Button>
            </div>
          )}
        </motion.div>
      </main>

      {/* Create/Edit Task Modal - Enhanced */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editingTask ? "Edit Task" : "Create New Task"}
            </DialogTitle>
            <DialogDescription>
              {editingTask ? "Update your task details" : "Add a new task to your list"}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={editingTask ? handleUpdateTask : handleCreateTask} className="space-y-4">
            <div>
              <Label htmlFor="title" className="text-sm font-medium mb-2 block">
                Task Title *
              </Label>
              <Input
                id="title"
                value={taskForm.title}
                onChange={(e) => setTaskForm({...taskForm, title: e.target.value})}
                placeholder="Enter task title"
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
                value={taskForm.description}
                onChange={(e) => setTaskForm({...taskForm, description: e.target.value})}
                placeholder="Describe your task (optional)"
                rows={3}
                className="text-base resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="priority" className="text-sm font-medium mb-2 block">
                  Priority
                </Label>
                <Select 
                  value={taskForm.priority} 
                  onValueChange={(value: "low" | "medium" | "high" | "urgent") => 
                    setTaskForm({...taskForm, priority: value})
                  }
                >
                  <SelectTrigger className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="estimatedTime" className="text-sm font-medium mb-2 block">
                  Estimated Time (minutes)
                </Label>
                <Input
                  id="estimatedTime"
                  type="number"
                  value={taskForm.estimatedTime}
                  onChange={(e) => setTaskForm({...taskForm, estimatedTime: parseInt(e.target.value) || 0})}
                  min="1"
                  className="h-12 text-base"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="tags" className="text-sm font-medium mb-2 block">
                Tags
              </Label>
              <Input
                id="tags"
                value={taskForm.tags}
                onChange={(e) => setTaskForm({...taskForm, tags: e.target.value})}
                placeholder="work, personal, urgent (comma separated)"
                className="h-12 text-base"
              />
            </div>

            <div>
              <Label htmlFor="dueDate" className="text-sm font-medium mb-2 block">
                Due Date
              </Label>
              <Input
                id="dueDate"
                type="datetime-local"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({...taskForm, dueDate: e.target.value})}
                className="h-12 text-base"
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
                {editingTask ? "Update Task" : "Create Task"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function MyList() {
  return (
    <Protected>
      <MyListContent />
    </Protected>
  );
}